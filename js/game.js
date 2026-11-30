/* ============================================================
   game.js — صفحة اللعبة
   تعرض كلمة (مبتدأ) عشوائية، وتولّد QR يحتوي نص الخبر الصحيح.
   ============================================================ */

const PAIRS = [
  { word: "العلم", answer: "مفيد" },
  { word: "السماء", answer: "صافية" },
  { word: "الكتاب", answer: "نور" },
  { word: "الطالب", answer: "مجتهد" },
];

const wordDisplay = document.getElementById("wordDisplay");
const drawBtn = document.getElementById("drawWord");
const speakWordBtn = document.getElementById("speakWord");
const qrArea = document.getElementById("qrArea");
const qrImage = document.getElementById("qrImage");
const revealBtn = document.getElementById("revealAnswer");
const answerHidden = document.getElementById("answerHidden");
const answerWord = document.getElementById("answerWord");

let current = null;

function drawRandom() {
  // اختيار عشوائي مختلف عن السابق إن أمكن
  let next;
  do {
    next = PAIRS[Math.floor(Math.random() * PAIRS.length)];
  } while (PAIRS.length > 1 && current && next.word === current.word);

  current = next;

  wordDisplay.textContent = current.word;
  wordDisplay.classList.remove("pop");
  void wordDisplay.offsetWidth; // إعادة تشغيل الأنيميشن
  wordDisplay.classList.add("pop");

  // إخفاء الإجابة السابقة
  answerHidden.hidden = true;
  revealBtn.hidden = false;

  // توليد رمز QR يحتوي نص الخبر الصحيح
  renderQR(current.answer);

  qrArea.hidden = false;

  // نطق الكلمة
  if (window.Sound) Sound.speak(current.word);
}

function renderQR(text) {
  // نستخدم مكتبة qrcodejs المحلية (js/qrcode.min.js)
  const holder = qrImage.parentElement.querySelector(".qr-canvas-holder");
  if (holder) holder.remove();

  if (typeof QRCode !== "undefined") {
    // qrcodejs ترسم داخل عنصر div
    const box = document.createElement("div");
    box.className = "qr-canvas-holder";
    qrImage.style.display = "none";
    qrImage.parentElement.appendChild(box);
    new QRCode(box, {
      text: text,
      width: 220,
      height: 220,
      colorDark: "#23324a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M,
    });
  } else {
    // بديل احتياطي: خدمة توليد QR عبر الإنترنت
    qrImage.style.display = "block";
    qrImage.src =
      "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
      encodeURIComponent(text);
  }
}

drawBtn.addEventListener("click", drawRandom);
speakWordBtn.addEventListener("click", () => {
  if (current) Sound.speak(current.word);
});
revealBtn.addEventListener("click", () => {
  if (!current) return;
  answerWord.textContent = current.answer;
  answerHidden.hidden = false;
  revealBtn.hidden = true;
  Sound.speak(current.answer);
});

// سحب أول كلمة تلقائياً بعد أول تفاعل لتسهيل التجربة
window.addEventListener("load", () => {
  drawRandom();
});
