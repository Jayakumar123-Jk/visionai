import { useMemo, useState } from 'react'
import { Mic, Send, Volume2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { sendChat } from '../services/api'
import { speak } from '../services/speech'

type Message = { role: 'user' | 'assistant'; content: string }

export default function Assistant() {
  const [params] = useSearchParams()
  const objectName = params.get('object') || 'No object selected'
  const confidence = Number(params.get('confidence') || 0)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const selectedObject = useMemo(() => objectName === 'No object selected' ? null : {
    name: objectName,
    confidence,
    count: 1,
  }, [objectName, confidence])

  const ask = async (text: string) => {
    if (!text.trim() || loading) return
    const next = [...messages, { role: 'user' as const, content: text }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const result = await sendChat(text, selectedObject, next.map(({ role, content }) => ({ role, content })))
      setMessages([...next, { role: 'assistant', content: result.reply }])
    } catch (err) {
      setMessages([...next, { role: 'assistant', content: err instanceof Error ? err.message : 'Assistant unavailable.' }])
    } finally {
      setLoading(false)
    }
  }

  const startVoice = () => {
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: typeof SpeechRecognitionCtor; webkitSpeechRecognition?: typeof SpeechRecognitionCtor }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognitionCtor }).webkitSpeechRecognition
    if (!SpeechRecognition) return
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.onresult = (event: SpeechRecognitionEvent) => setInput(event.results[0][0].transcript)
    recognition.start()
  }

  return (
    <main className="assistant-layout">
      <aside className="assistant-context">
        <span>SELECTED OBJECT</span>
        <div className="selected-object"><div>{objectName.slice(0, 1).toUpperCase()}</div><section><h2>{objectName}</h2><p>{confidence ? `${Math.round(confidence * 100)}% detection confidence` : 'Select from Scanner'}</p></section></div>
        <h3>Suggested questions</h3>
        {['Tell me about this object', 'What does it eat?', 'Where does it live?', 'Give me interesting facts'].map((question) => <button key={question} onClick={() => ask(question)}>{question}</button>)}
      </aside>
      <section className="chat-panel">
        <div className="chat-heading"><div><span>VISION AI</span><h1>Object Assistant</h1></div><button className="icon-button" onClick={() => speak(messages.at(-1)?.content || '')}><Volume2 size={18} /></button></div>
        <div className="messages">
          {!messages.length && <div className="assistant-welcome"><div>AI</div><h2>How can I help you understand this object?</h2><p>Select an object in the scanner, then ask about its purpose, characteristics or behaviour.</p></div>}
          {messages.map((message, index) => <div key={index} className={`message ${message.role}`}><b>{message.role === 'assistant' ? 'VISIONAI' : 'YOU'}</b><p>{message.content}</p></div>)}
          {loading && <div className="message assistant"><b>VISIONAI</b><p>Thinking...</p></div>}
        </div>
        <form className="chat-input" onSubmit={(event) => { event.preventDefault(); ask(input) }}>
          <button type="button" onClick={startVoice}><Mic size={18} /></button>
          <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about the selected object..." />
          <button type="submit"><Send size={18} /></button>
        </form>
      </section>
    </main>
  )
}

declare class SpeechRecognitionCtor {
  lang: string
  onresult: (event: SpeechRecognitionEvent) => void
  start(): void
}
interface SpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}
