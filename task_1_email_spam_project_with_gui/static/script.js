document.getElementById('checkBtn').addEventListener('click', (e) => {
    e.preventDefault();

    const emailText = document.getElementById('email_text').value.trim();
    if (emailText === '') {
        alert('Please enter email text');
        return;
    }

    const resultDiv = document.getElementById('result');
    resultDiv.textContent = '';
    resultDiv.style.opacity = 1;

    fetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `email_text=${encodeURIComponent(emailText)}`
    })
        .then(response => response.json())
        .then(data => {
            // Show "Inbox" instead of "Not Spam"
            let displayText = data.prediction === "Not Spam" ? "Inbox" : "Spam";
            typeWriter(displayText, resultDiv);
            resultDiv.style.color = "#ffffff"; // White text
        })
        .catch(err => console.error(err));
});

// Typing effect
function typeWriter(text, element) {
    element.textContent = '';
    let i = 0;
    const speed = 50;
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}