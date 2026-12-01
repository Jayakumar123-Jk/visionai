import streamlit as st 
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB


st.title("Spam Message Detection App")
st.write("Enter a message and the app will tell you if it's Spam or Ham (Good Message).")


@st.cache_data
def load_data():
    df = pd.read_csv('spam(1).csv')
    df = df[['Category', 'Message']]  # Ensure only relevant columns
    df['spam'] = df.Category.apply(lambda x: 1 if x=='spam' else 0)
    return df

df = load_data()

@st.cache_resource
def train_model(df):
    X = df.Message
    y = df.spam

    v = CountVectorizer()
    X_cv = v.fit_transform(X)

    model = MultinomialNB()
    model.fit(X_cv, y)

    return model, v

model, vectorizer = train_model(df)


user_input = st.text_area("Enter your message here:")

if st.button("Check Message"):
    if user_input.strip() == "":
        st.warning("Please enter a message first!")
    else:
        input_cv = vectorizer.transform([user_input])
        prediction = model.predict(input_cv)[0]
        result = "Spam 🚫" if prediction == 1 else "Ham ✅"
        st.success(f"The message is classified as: {result}")


if st.checkbox("Show Dataset"):
    st.dataframe(df.head(10))
