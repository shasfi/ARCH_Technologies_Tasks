import pickle

# Load the trained model
with open('spam_model.pkl', 'rb') as f:
    model = pickle.load(f)

# Load the vectorizer
with open('vectorizer.pkl', 'rb') as f:
    vectorizer = pickle.load(f)

def predict_email(text):
    """
    Predicts if the email is Spam or Not Spam
    """
    if not text.strip():
        return "No text provided"
    text_vector = vectorizer.transform([text])
    prediction = model.predict(text_vector)
    return 'Spam' if prediction[0] == 1 else 'Not Spam'
