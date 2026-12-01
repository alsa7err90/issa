const { EdgeTTS } = require("@andresaya/edge-tts");
const fs = require("fs");
const path = require("path");

const OUTPUT_DIR = process.argv[2] || ".";
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const JOBS = [
  { file: "task", voice: "ar-SA-ZariyahNeural", rate: "-5%",
    text: "صِفْ مَا تَرَاهُ فِي الصُّورَةِ بِجُمْلَةٍ مُفِيدَةٍ تَبْدَأُ بِاسْمٍ." },
  { file: "mubtada", voice: "ar-SA-ZariyahNeural", rate: "-5%",
    text: "مَنْ هُوَ المُبْتَدَأ؟ هُوَ الِاسْمُ الَّذِي تَبْدَأُ بِهِ الجُمْلَةُ الِاسْمِيَّةُ. يَكُونُ دَائِمًا مَرْفُوعًا، وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ. نَضَعُ المُبْتَدَأَ فِي بِدَايَةِ الجُمْلَةِ ثُمَّ نُخْبِرُ عَنْهُ. مِثَالٌ: الحَدِيقَةُ جَمِيلَةٌ. كَلِمَةُ الحَدِيقَةِ هِيَ المُبْتَدَأُ وَهِيَ مَرْفُوعَةٌ بِالضَّمَّةِ." },
  { file: "khabar", voice: "ar-SA-HamedNeural", rate: "-8%",
    text: "أَنَا الَّذِي أُتِمُّ المَعْنَى. وَبِدُونِي لَا تَكْتَمِلُ الجُمْلَةُ. وَأَنَا مَرْفُوعٌ بِالضَّمَّةِ مِثْلَ صَدِيقِي المُبْتَدَأِ." },
  { file: "word-alilm", voice: "ar-SA-ZariyahNeural", rate: "+0%", text: "العِلْمُ." },
  { file: "word-alsama", voice: "ar-SA-ZariyahNeural", rate: "+0%", text: "السَّمَاءُ." },
  { file: "word-alkitab", voice: "ar-SA-ZariyahNeural", rate: "+0%", text: "الكِتَابُ." },
  { file: "word-altalib", voice: "ar-SA-ZariyahNeural", rate: "+0%", text: "الطَّالِبُ." },
  { file: "ans-mufid", voice: "ar-SA-HamedNeural", rate: "+0%", text: "مُفِيدٌ." },
  { file: "ans-safiya", voice: "ar-SA-HamedNeural", rate: "+0%", text: "صَافِيَةٌ." },
  { file: "ans-noor", voice: "ar-SA-HamedNeural", rate: "+0%", text: "نُورٌ." },
  { file: "ans-mujtahid", voice: "ar-SA-HamedNeural", rate: "+0%", text: "مُجْتَهِدٌ." },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  for (const job of JOBS) {
    const outPath = path.join(OUTPUT_DIR, job.file + ".mp3");
    let ok = false;
    for (let attempt = 1; attempt <= 4 && !ok; attempt++) {
      try {
        const tts = new EdgeTTS();
        await tts.synthesize(job.text, job.voice, { rate: job.rate, pitch: "+0Hz", volume: "+0%" });
        await tts.toFile(outPath);
        const size = fs.existsSync(outPath) ? fs.statSync(outPath).size : 0;
        if (size < 2000) throw new Error("ملف صغير");
        console.log(`OK  ${job.file}.mp3 (${size} bytes) [${job.voice}]`);
        ok = true;
      } catch (e) {
        console.log(`... ${job.file} attempt ${attempt}: ${e.message}`);
        await sleep(1200 * attempt);
      }
    }
    if (!ok) console.log(`ERR ${job.file}`);
    await sleep(600);
  }
  console.log("DONE");
})();
