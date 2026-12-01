from flask import Flask, render_template, request
from recommender import recommend_movies

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/recommend', methods=['POST'])
def recommend():
    movie_name = request.form.get('movie_name', '').strip()
    if not movie_name:
        recommendations = ["Please enter a movie name"]
    else:
        recommendations = recommend_movies(movie_name)
    return render_template('dashboard.html', movie_name=movie_name, recommendations=recommendations)

if __name__ == '__main__':
    app.run(debug=True)
