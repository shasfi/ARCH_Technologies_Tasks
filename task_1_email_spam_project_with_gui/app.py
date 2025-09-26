from flask import Flask, render_template, request, jsonify
from spam_classifier import predict_email

app = Flask(__name__)

# Home page
@app.route('/')
def index():
    return render_template('index.html')

# Prediction route
@app.route('/predict', methods=['POST'])
def predict():
    email_text = request.form.get('email_text')
    if not email_text or email_text.strip() == '':
        return jsonify({'prediction': 'No email text provided'})
    result = predict_email(email_text)
    return jsonify({'prediction': result})

if __name__ == '__main__':
    app.run(debug=True)
