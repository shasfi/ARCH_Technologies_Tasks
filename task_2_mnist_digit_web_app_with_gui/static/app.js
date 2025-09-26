// static/app.js
// Backend (Flask /predict) version — no TFJS model loading in browser

const sampleImages = [
  "static/samples/0.png",
  "static/samples/1.jpg",
  "static/samples/2.png",
  "static/samples/3.png",
  "static/samples/4.png",
  "static/samples/5.png",
  "static/samples/6.png",
  "static/samples/7.png",
  "static/samples/8.png",
  "static/samples/9.png"
];

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn-random');
  if (btn) btn.addEventListener('click', showRandomDigit);
});

function showRandomDigit() {
  const idx = Math.floor(Math.random() * sampleImages.length);
  const imgPath = sampleImages[idx];
  const imgEl = document.getElementById('digit-img');
  const predBox = document.getElementById('prediction');
  if (!imgEl || !predBox) return;

  imgEl.classList.remove('fade-in');
  void imgEl.offsetWidth; // restart animation
  imgEl.src = imgPath;
  imgEl.classList.add('fade-in');

  predBox.innerHTML = '<div class="result-card">⏳ Preparing image...</div>';

  if (imgEl.complete) {
    // already cached
    setTimeout(() => sendImageToBackend(imgEl), 200);
  } else {
    imgEl.onload = () => setTimeout(() => sendImageToBackend(imgEl), 200);
    imgEl.onerror = () => predBox.innerHTML = '<div class="result-card">Failed to load image.</div>';
  }
}

async function sendImageToBackend(imgEl) {
  const predBox = document.getElementById('prediction');
  if (!predBox) return;

  try {
    // draw image to offscreen canvas and get dataURL
    const canvas = document.createElement('canvas');
    const w = imgEl.naturalWidth || imgEl.width || 280;
    const h = imgEl.naturalHeight || imgEl.height || 280;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    // optional: fill white background if sample images have transparency
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(imgEl, 0, 0, w, h);
    const dataURL = canvas.toDataURL('image/png');

    predBox.innerHTML = '<div class="result-card">⏳ Sending to server...</div>';

    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataURL })
    });

    if (!res.ok) {
      const txt = await res.text();
      predBox.innerHTML = `<div class="result-card">Server error: ${res.status}</div>`;
      console.error('Server error:', res.status, txt);
      return;
    }

    const json = await res.json();
    if (json.error) {
      predBox.innerHTML = `<div class="result-card">Error: ${json.error}</div>`;
      return;
    }

    const probs = json.probs || [];
    const pred = json.prediction;
    const conf = (json.confidence * 100).toFixed(2);

    predBox.innerHTML = `
      <div class="result-card bounce">
        <h2>Prediction</h2>
        <p><strong style="font-size:1.2rem">${pred}</strong></p>
        <p style="margin-top:6px;color:#cbd5e1">Confidence: <strong>${conf}%</strong></p>
        <div class="prob-grid" style="margin-top:10px">
          ${probs.map((p,i) => `
            <div class="prob-row" style="display:flex;align-items:center;gap:8px;margin:6px 0">
              <div class="prob-label" style="width:22px;text-align:center">${i}</div>
              <div class="prob-bar" style="flex:1;height:10px;background:rgba(255,255,255,0.08);border-radius:6px;overflow:hidden">
                <div class="prob-inner" style="height:100%;background:linear-gradient(90deg,#6ee7b7,#34d399);width:${(p*100).toFixed(1)}%"></div>
              </div>
              <div class="prob-num" style="width:60px;text-align:right">${(p*100).toFixed(1)}%</div>
            </div>`).join('')}
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Prediction failed:', err);
    predBox.innerHTML = '<div class="result-card">Prediction failed. Check console.</div>';
  }
}
