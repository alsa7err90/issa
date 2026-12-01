/* ============================================================
   game.js — صفحة اللعبة
   عند فتح الصفحة تظهر كلمة (مبتدأ) عشوائية تلقائياً،
   ويتولّد رمز QR يحتوي نص الخبر الصحيح لهذه الكلمة.
   ============================================================ */

const PAIRS = [
  { word: "العلم", answer: "مفيد", wordAudio: "audio/word-alilm.mp3", answerAudio: "audio/ans-mufid.mp3" },
  { word: "السماء", answer: "صافية", wordAudio: "audio/word-alsama.mp3", answerAudio: "audio/ans-safiya.mp3" },
  { word: "الكتاب", answer: "نور", wordAudio: "audio/word-alkitab.mp3", answerAudio: "audio/ans-noor.mp3" },
  { word: "الطالب", answer: "مجتهد", wordAudio: "audio/word-altalib.mp3", answerAudio: "audio/ans-mujtahid.mp3" },
];

const wordDisplay = document.getElementById("wordDisplay");
const speakWordBtn = document.getElementById("speakWord");
const qrArea = document.getElementById("qrArea");
const qrImage = document.getElementById("qrImage");

let current = null;

/** اختيار كلمة عشوائية وعرضها مع توليد رمز QR للخبر الصحيح */
function showRandomWord() {
  current = PAIRS[Math.floor(Math.random() * PAIRS.length)];

  wordDisplay.textContent = current.word;
  wordDisplay.classList.remove("pop");
  void wordDisplay.offsetWidth; // إعادة تشغيل الأنيميشن
  wordDisplay.classList.add("pop");

  renderQR(current.answer);
  qrArea.hidden = false;
}

/** توليد رمز QR يحتوي نص الخبر الصحيح */
function renderQR(text) {
  const holder = qrImage.parentElement.querySelector(".qr-canvas-holder");
  if (holder) holder.remove();

  if (typeof QRCode !== "undefined") {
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

speakWordBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (current) Sound.play(current.wordAudio, current.word);
});

// ننتظر تحميل الصفحة لضمان جهوزية مكتبة QR
window.addEventListener("load", () => {
  showRandomWord();
});
