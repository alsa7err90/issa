/* ============================================================
   app.js — المنطق المشترك بين الصفحات
   الصوت: يشغّل ملفات MP3 عربية طبيعية (مجلد audio/) ،
          ومع فشل التحميل يستخدم صوت المتصفح كاحتياط.
   ============================================================ */

/* ---------- إعدادات الصوت ---------- */
const Sound = (() => {
  const supported = "speechSynthesis" in window;
  let enabled = true;
  let arabicVoice = null;
  let current = null; // HTMLAudioElement قيد التشغيل

  function pickVoice() {
    if (!supported) return;
    const voices = speechSynthesis.getVoices();
    if (!voices.length) return;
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

  /** تشغيل ملف MP3، وعند الفشل نعود لصوت المتصفح */
  function play(file, fallbackText, opts = {}) {
    if (!enabled) return;
    stop();
    const audio = new Audio(file);
    current = audio;
    audio.play().catch(() => {
      // فشل تشغيل الملف (لم يُحمّل أو منع المتصفح) → صوت المتصفح
      if (fallbackText) speak(fallbackText, opts);
    });
  }

  /** صوت المتصفح (احتياط فقط) */
  function speak(text, { rate = 0.92, pitch = 1.05 } = {}) {
    if (!supported || !enabled || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = rate;
    u.pitch = pitch;
    speechSynthesis.speak(u);
  }

  function stop() {
    if (current) {
      try { current.pause(); current.currentTime = 0; } catch {}
      current = null;
    }
    if (supported) speechSynthesis.cancel();
  }

  function setEnabled(v) {
    enabled = v;
    if (!v) stop();
  }

  return { play, speak, stop, setEnabled, isEnabled: () => enabled, supported };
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

/* ---------- ربط الأزرار الصوتية بملفات MP3 ---------- */
function bindAudio(map) {
  Object.entries(map).forEach(([id, cfg]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", () => Sound.play(cfg.file, cfg.text));
  });
}

/* ---------- التهيئة حسب الصفحة ---------- */
function initPage() {
  const page = document.body.dataset.page;
  initSoundToggle();

  if (page === "home") {
    bindAudio({
      playTask: {
        file: "audio/task.mp3",
        text: "صِفْ مَا تَرَاهُ فِي الصُّورَةِ بِجُمْلَةٍ مُفِيدَةٍ تَبْدَأُ بِاسْمٍ.",
      },
    });

    // صورة احتياطية إن تعذّر تحميل الصورة الأساسية
    const photo = document.querySelector(".garden-photo");
    if (photo) {
      photo.addEventListener("error", function handler() {
        const fb = photo.dataset.fallback;
        if (fb && photo.src !== fb) {
          photo.src = fb;
        } else {
          photo.removeEventListener("error", handler);
        }
      });
    }

    // تشغيل تلقائي بعد أول تفاعل من المستخدم (سياسة المتصفح)
    const auto = () => {
      Sound.play(
        "audio/task.mp3",
        "صِفْ مَا تَرَاهُ فِي الصُّورَةِ بِجُمْلَةٍ مُفِيدَةٍ تَبْدَأُ بِاسْمٍ."
      );
      document.removeEventListener("click", auto);
      document.removeEventListener("touchstart", auto);
    };
    document.addEventListener("click", auto, { once: true });
    document.addEventListener("touchstart", auto, { once: true });
  }

  if (page === "mubtada") {
    bindAudio({
      speakMubtada: {
        file: "audio/mubtada.mp3",
        text:
          "المُبْتَدَأُ هُوَ الِاسْمُ الَّذِي تَبْدَأُ بِهِ الجُمْلَةُ، وَيَكُونُ مَرْفُوعًا دَائِمًا بِالضَّمَّةِ. مِثَالٌ: الحَدِيقَةُ جَمِيلَةٌ.",
      },
    });
  }

  if (page === "khabar") {
    bindAudio({
      speakKhabar: {
        file: "audio/khabar.mp3",
        text:
          "أَنَا الَّذِي أُتِمُّ المَعْنَى. وَبِدُونِي لَا تَكْتَمِلُ الجُمْلَةُ. وَأَنَا مَرْفُوعٌ بِالضَّمَّةِ مِثْلَ صَدِيقِي المُبْتَدَأِ.",
      },
    });
    // تشغيل تلقائي عند أول تفاعل
    const auto = () => {
      Sound.play(
        "audio/khabar.mp3",
        "أَنَا الَّذِي أُتِمُّ المَعْنَى. وَبِدُونِي لَا تَكْتَمِلُ الجُمْلَةُ. وَأَنَا مَرْفُوعٌ بِالضَّمَّةِ مِثْلَ صَدِيقِي المُبْتَدَأِ."
      );
      document.removeEventListener("click", auto);
      document.removeEventListener("touchstart", auto);
    };
    document.addEventListener("click", auto, { once: true });
    document.addEventListener("touchstart", auto, { once: true });
  }
}

document.addEventListener("DOMContentLoaded", initPage);
