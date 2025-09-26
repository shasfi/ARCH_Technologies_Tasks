from flask import Flask, render_template, request, jsonify
from tensorflow.keras.models import load_model
import numpy as np
from PIL import Image, ImageOps
import io, base64, cv2

app = Flask(__name__)
model = load_model('models/mnist_cnn.h5')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json.get('image')
    if not data:
        return jsonify({'error': 'no image provided'}), 400

    header, encoded = data.split(',', 1)
    img_bytes = base64.b64decode(encoded)
    img = Image.open(io.BytesIO(img_bytes)).convert('L')
    img = ImageOps.invert(img)
    arr = np.array(img)
    arr = cv2.resize(arr, (28, 28))
    _, arr = cv2.threshold(arr, 128, 255, cv2.THRESH_BINARY)
    arr = arr.astype('float32') / 255.0
    arr = arr.reshape(1, 28, 28, 1)

    probs = model.predict(arr)[0]
    pred = int(np.argmax(probs))
    conf = float(np.max(probs))
    probs_list = probs.tolist()

    return jsonify({'prediction': pred, 'confidence': conf, 'probs': probs_list})

if __name__ == '__main__':
    app.run(debug=True)
