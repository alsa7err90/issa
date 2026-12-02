/* ============================================================
   game.js — صفحة اللعبة
   تعرض كلمة المبتدأ المطلوبة حسب معامل الرابط (?word=السماء).
   لإضافة اسم جديد: أضف سطراً في قائمة WORDS بالأسفل (كلمة/صوت).
   ============================================================ */

/* قائمة الأسماء المتاحة.
   - كلمة بلا صوت: wordAudio يساوي "" أو يُحذف السطر.
   - يمكن إضافة أي اسم جديد هنا. */
const WORDS = [
  { word: "العلم",  audio: "audio/word-alilm.mp3"   },
  { word: "السماء", audio: "audio/word-alsama.mp3"  },
  { word: "الكتاب", audio: "audio/word-alkitab.mp3" },
  { word: "الطالب", audio: "audio/word-altalib.mp3" },
];

const wordDisplay = document.getElementById("wordDisplay");
const speakWordBtn = document.getElementById("speakWord");

/* نجلب الكلمة المطلوبة من الرابط: ?word=السماء */
function getRequestedWord() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("word") || params.get("w") || "").trim();
}

/* نبحث عن الاسم في القائمة (تطابق مع تجاهل الهمزات والتشكيل البسيط) */
function normalizeAr(s) {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // التشكيل والتطويل
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();
}

function findEntry(name) {
  if (!name) return null;
  const target = normalizeAr(name);
  return WORDS.find((w) => normalizeAr(w.word) === target) || null;
}

let current = null;

/* عرض الكلمة المطلوبة (أو رسالة إن لم تُحدَّد / غير موجودة) */
function showWord() {
  const requested = getRequestedWord();
  const entry = findEntry(requested);

  if (entry) {
    current = entry;
    wordDisplay.textContent = entry.word;
    if (speakWordBtn) speakWordBtn.hidden = !entry.audio;
  } else {
    current = null;
    wordDisplay.textContent = requested || "…";
    if (speakWordBtn) speakWordBtn.hidden = true;
  }

  wordDisplay.classList.remove("pop");
  void wordDisplay.offsetWidth; // إعادة تشغيل الأنيميشن
  wordDisplay.classList.add("pop");
}

if (speakWordBtn) {
  speakWordBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (current && current.audio) Sound.play(current.audio, current.word);
  });
}

window.addEventListener("load", showWord);
