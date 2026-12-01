import httpx
from app.config import settings
from app.models.schemas import AssistantRequest, AssistantResponse
from app.services.object_info_service import get_object_info


class AssistantService:
    def chat(self, request: AssistantRequest) -> AssistantResponse:
        selected = request.selected_object
        if settings.llm_api_key:
            try:
                context = get_object_info(selected.name) if selected else {
                    "name": "General scene",
                    "description": "No specific object is currently selected.",
                }
                messages = [{"role": item.role, "content": item.content} for item in request.history[-8:]]
                messages.append({"role": "user", "content": request.message})
                payload = {
                    "model": settings.llm_model,
                    "messages": [
                        {"role": "system", "content": "You are VISIONAI, an accurate vision assistant. Use the selected object context. Distinguish YOLO confidence from factual certainty."},
                        {"role": "system", "content": f"Selected object context: {context}"},
                        *messages,
                    ],
                    "temperature": 0.7,
                }
                with httpx.Client(timeout=30) as client:
                    response = client.post(
                        f"{settings.llm_api_base.rstrip('/')}/chat/completions",
                        headers={"Authorization": f"Bearer {settings.llm_api_key}", "Content-Type": "application/json"},
                        json=payload,
                    )
                    response.raise_for_status()
                    reply = response.json()["choices"][0]["message"]["content"]
                    return AssistantResponse(reply=reply, mode="llm")
            except Exception as exc:
                return AssistantResponse(
                    reply=f"LLM request failed: {type(exc).__name__}. Using local information instead.",
                    mode="local_fallback",
                )

        if not selected:
            return AssistantResponse(
                reply="Select a detected object first. I can then explain it using the available local knowledge.",
                mode="local_fallback",
            )

        info = get_object_info(selected.name)
        lower = request.message.lower()
        if "name" in lower or "scientific" in lower:
            answer = f"The selected object is detected as {selected.name}. Scientific name: {info.get('scientific_name', 'Not available for this broad visual class')}."
        elif "eat" in lower or "diet" in lower:
            answer = info.get("diet", f"Specific dietary information is not available for {selected.name}.")
        elif "live" in lower or "habitat" in lower:
            answer = info.get("habitat", f"No specific habitat information is available for {selected.name}.")
        elif "danger" in lower:
            answer = f"Safety depends on context and the exact individual or object. {info['description']}"
        elif "fact" in lower:
            answer = "Interesting facts: " + " ".join(info.get("facts", []))
        elif "characteristic" in lower or "look" in lower:
            answer = "Characteristics: " + ", ".join(info.get("characteristics", []))
        else:
            answer = (
                f"{info['description']} "
                f"{'Scientific name: ' + info['scientific_name'] + '. ' if info.get('scientific_name') else ''}"
                f"Characteristics: {', '.join(info.get('characteristics', []))}. "
                f"{' '.join(info.get('facts', []))}"
            )
        return AssistantResponse(reply=answer, mode="local_fallback")
