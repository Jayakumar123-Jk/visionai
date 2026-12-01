import pandas as pd
import re
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


nltk.download('punkt')
nltk.download('stopwords')

stop_words = set(stopwords.words('english'))


df = pd.read_csv('movies.csv')


req_columns = ['genres', 'keywords', 'overview', 'title']
df = df[req_columns].dropna().reset_index(drop=True)


df['combined'] = df['genres'] + ' ' + df['keywords'] + ' ' + df['overview']

def preprocess_text(text):
    text = re.sub(r'[^a-zA-Z\s]', '', str(text))
    text = text.lower()
    tokens = word_tokenize(text)
    filtered = [w for w in tokens if w not in stop_words]
    return ' '.join(filtered)

df['cleaned_text'] = df['combined'].apply(preprocess_text)


tfidf_vectorizer = TfidfVectorizer(max_features=5000)
tfidf_matrix = tfidf_vectorizer.fit_transform(df['cleaned_text'])
cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

def recommend_movies(movie_name, top_n=5):
    movie_name = movie_name.strip().lower()
    mask = df['title'].str.lower() == movie_name
    indices = df[mask].index

    if len(indices) == 0:
        
        mask = df['title'].str.lower().str.contains(movie_name)
        indices = df[mask].index
        if len(indices) == 0:
            return ["Movie not found in dataset"]

    movie_idx = indices[0]
    sim_scores = list(enumerate(cosine_sim[movie_idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    top_indices = [idx for idx, _ in sim_scores[1:top_n+1]]

    return df['title'].iloc[top_indices].tolist()
