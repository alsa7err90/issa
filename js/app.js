/* ============================================================
   app.js — المنطق المشترك بين الصفحات
   الصوت: Speech Synthesis (صوت المتصفح) بالعربية
   ============================================================ */

/* ---------- إعدادات الصوت ---------- */
const Sound = (() => {
  const supported = "speechSynthesis" in window;
  let enabled = true;
  let arabicVoice = null;

  function pickVoice() {
    if (!supported) return;
    const voices = speechSynthesis.getVoices();
    if (!voices.length) return;
    // نفضّل صوتاً عربياً
    arabicVoice =
      voices.find((v) => /ar[-_]?(SA|EG|AE|JO|IQ|MA|DZ|KW|QA)/i.test(v.lang)) ||
      voices.find((v) => /^ar/i.test(v.lang)) ||
      voices.find((v) => /arabic/i.test(v.name)) ||
      null;
  }

  if (supported) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }

  function speak(text, { rate = 0.92, pitch = 1.05 } = {}) {
    if (!supported || !enabled) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = rate;
    u.pitch = pitch;
    speechSynthesis.speak(u);
  }

  function stop() {
    if (supported) speechSynthesis.cancel();
  }

  function setEnabled(v) {
    enabled = v;
    if (!v) stop();
  }

  return { speak, stop, setEnabled, isEnabled: () => enabled, supported };
})();

/* ---------- زر كتم الصوت ---------- */
function initSoundToggle() {
  const btn = document.getElementById("soundToggle");
  if (!btn) return;
  const stored = localStorage.getItem("soundEnabled");
  if (stored === "0") {
    Sound.setEnabled(false);
    btn.classList.add("off");
    btn.textContent = "🔇";
  }
  btn.addEventListener("click", () => {
    const next = !Sound.isEnabled();
    Sound.setEnabled(next);
    localStorage.setItem("soundEnabled", next ? "1" : "0");
    btn.classList.toggle("off", !next);
    btn.textContent = next ? "🔊" : "🔇";
  });
}

/* ---------- ربط الأزرار الصوتية ---------- */
function bindSpeak(idsOrMap) {
  Object.entries(idsOrMap).forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", () => Sound.speak(text));
  });
}

/* ---------- التهيئة حسب الصفحة ---------- */
function initPage() {
  const page = document.body.dataset.page;
  initSoundToggle();

  if (page === "home") {
    bindSpeak({ playTask: "صِف ما تراه في الصورة بجملة مفيدة تبدأ باسم." });
    // تشغيل تلقائي هادئ بعد أول تفاعل من المستخدم (سياسة المتصفح)
    const auto = () => {
      Sound.speak("صِف ما تراه في الصورة بجملة مفيدة تبدأ باسم.");
      document.removeEventListener("click", auto);
      document.removeEventListener("touchstart", auto);
    };
    document.addEventListener("click", auto, { once: true });
    document.addEventListener("touchstart", auto, { once: true });
  }

  if (page === "mubtada") {
    bindSpeak({
      speakMubtada:
        "المبتدأ هو الاسم الذي تبدأ به الجملة، ويكون مرفوعاً دائماً بالضمة. مثال: الحديقةُ جميلةٌ.",
    });
  }

  if (page === "khabar") {
    bindSpeak({
      speakKhabar:
        "أنا الذي أتمم المعنى. وبدوني لا تكتمل الجملة. وأنا مرفوع بالضمة مثل صديقي المبتدأ.",
    });
    // تشغيل تلقائي عند أول تفاعل
    const auto = () => {
      Sound.speak(
        "أنا الذي أتمم المعنى. وبدوني لا تكتمل الجملة. وأنا مرفوع بالضمة مثل صديقي المبتدأ."
      );
      document.removeEventListener("click", auto);
      document.removeEventListener("touchstart", auto);
    };
    document.addEventListener("click", auto, { once: true });
    document.addEventListener("touchstart", auto, { once: true });
  }
}

document.addEventListener("DOMContentLoaded", initPage);
