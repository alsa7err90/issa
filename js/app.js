/* ============================================================
   app.js — المنطق المشترك بين الصفحات
   الصوت: يشغّل ملفات MP3 عربية طبيعية (مجلد audio/).
          عند فشل تشغيل الملف فقط، يُستخدم صوت المتصفح كاحتياط.
   ============================================================ */

/* ---------- إعدادات الصوت ---------- */
const Sound = (() => {
  const supported = "speechSynthesis" in window;
  let enabled = true;
  let arabicVoice = null;
  let current = null;    // عنصر الصوت النشط حالياً
  let playToken = 0;     // يمنع تشغيل أكثر من صوت في وقت واحد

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

  /** صوت المتصفح (احتياط فقط، لا يُستخدم إلا إذا فشل ملف MP3) */
  function speakFallback(text, token, opts = {}) {
    if (!supported || !enabled || !text || token !== playToken) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = opts.rate || 0.92;
    u.pitch = opts.pitch || 1.05;
    speechSynthesis.speak(u);
  }

  /**
   * تشغيل ملف MP3. إن تعذّر تشغيله، تُستخدم النسخة الاحتياطية بصوت المتصفح.
   * لا يُشغّل أبداً صوتين في الوقت نفسه.
   */
  function play(file, fallbackText, opts = {}) {
    if (!enabled) return;
    stop(); // إيقاف أي صوت سابق أولاً
    const token = ++playToken;

    const audio = new Audio(file);
    audio.preload = "auto";
    current = audio;

    audio.addEventListener("ended", () => {
      if (current === audio) current = null;
    });

    const promise = audio.play();
    if (promise && promise.catch) {
      promise.catch(() => {
        // فشل تحميل/تشغيل الملف → النسخة الاحتياطية فقط
        if (current === audio) current = null;
        speakFallback(fallbackText, token, opts);
      });
    }
  }

  function stop() {
    playToken++; // يُبطل أي تشغيل احتياطي قيد الانتظار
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

  return { play, stop, setEnabled, isEnabled: () => enabled, supported };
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
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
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
    if (el) {
      el.addEventListener("click", (e) => {
        e.stopPropagation(); // لا تُفعّل أي تشغيل تلقائي للصفحة
        Sound.play(cfg.file, cfg.text);
      });
    }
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
  }

  if (page === "mubtada") {
    // النص الصوتي = نفس النص المكتوب في الصفحة تماماً
    bindAudio({
      speakMubtada: {
        file: "audio/mubtada.mp3",
        text:
          "مَنْ هُوَ المُبْتَدَأ؟ هُوَ الِاسْمُ الَّذِي تَبْدَأُ بِهِ الجُمْلَةُ الِاسْمِيَّةُ. يَكُونُ دَائِمًا مَرْفُوعًا، وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ. نَضَعُ المُبْتَدَأَ فِي بِدَايَةِ الجُمْلَةِ ثُمَّ نُخْبِرُ عَنْهُ. مِثَالٌ: الحَدِيقَةُ جَمِيلَةٌ. كَلِمَةُ الحَدِيقَةِ هِيَ المُبْتَدَأُ وَهِيَ مَرْفُوعَةٌ بِالضَّمَّةِ.",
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
  }
}

document.addEventListener("DOMContentLoaded", initPage);
