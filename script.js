const flashEl = document.getElementById("flash");
const shutterBtn = document.getElementById("shutter");
const polaroidEl = document.getElementById("polaroid");
const typedTextEl = document.getElementById("typedText");
const replayBtn = document.getElementById("replay");
const memoryImageEl = document.getElementById("memoryImage");
const bgmEl = document.getElementById("bgm");

/**
 * Replace this later with your real message (multiple paragraphs supported).
 * Each string is 1 paragraph.
 */
const MESSAGE_PARAGRAPHS = [
  "Hi Chelsea Aurel Ainaya Iskandar!!! Mungkin ini ada sedikit keisengan aku, hasil dari gabut  ditinggal tidur kamu.",
  "Cel terimakasih banyak kamu hadir ketika lagi di masa gelap dan kondisi aku yang cukup down, setelah ditinggal banyak orang yang aku sayang.",
  "Sekarang rasanya hari aku sudah tidak hambar lagi, hari - hari baruku punya warna lagi, kamu adalah alasan aku untuk bangkit lagi untuk kita tetap sama - sama terus, dan mengejar masing - masing mimpi kita.",
  "Aku sangat berharap pada hubungan ini kita saling support pada proses kita masing - masing.",
  "I LOVE U SO MUCH MY BEAUTY GIRL <3",
];

let isBusy = false;
let typingAbortController = null;

let bgmFadeTimer = null;

// --- Image fallback: if the current src fails, fall back to gf.jpg.
// Note: guard prevents looping if gf.jpg is missing too.
memoryImageEl.addEventListener("error", () => {
  const fallbackSrc = "assets/gf.jpg";
  if (
    !memoryImageEl.getAttribute("src") ||
    memoryImageEl.getAttribute("src") === fallbackSrc
  )
    return;
  memoryImageEl.src = fallbackSrc;
});

// --- Web Audio (simple, no external audio files)
let audioCtx = null;
let musicNodes = null;

function stopBgmFade() {
  if (bgmFadeTimer) {
    window.clearInterval(bgmFadeTimer);
    bgmFadeTimer = null;
  }
}

async function startBgmMuted() {
  if (!bgmEl) return;
  stopBgmFade();

  // Start from beginning on each shoot/replay
  try {
    bgmEl.currentTime = 0;
  } catch {
    // ignore
  }

  bgmEl.volume = 0.0;
  try {
    await bgmEl.play();
  } catch {
    // Some browsers can still block playback; we fail gracefully.
  }
}

function fadeBgmTo(targetVolume = 0.6, durationMs = 900) {
  if (!bgmEl) return;
  stopBgmFade();

  const steps = 18;
  const stepMs = Math.max(20, Math.floor(durationMs / steps));
  const start = bgmEl.volume;
  const delta = targetVolume - start;
  let i = 0;

  bgmFadeTimer = window.setInterval(() => {
    i += 1;
    const t = Math.min(1, i / steps);
    bgmEl.volume = Math.max(0, Math.min(1, start + delta * t));
    if (t >= 1) stopBgmFade();
  }, stepMs);
}

function ensureAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playClick(time = 0) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + time;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(650, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

function playFlashWhoosh(time = 0) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + time;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(1200, now);
  osc.frequency.exponentialRampToValueAtTime(260, now + 0.18);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

function startBackgroundMusic() {
  if (!audioCtx || musicNodes) return;

  const master = audioCtx.createGain();
  master.gain.value = 0.05;
  master.connect(audioCtx.destination);

  // Simple looping pad using 2 oscillators + gentle filter.
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.7;
  filter.connect(master);

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  osc1.type = "sine";
  osc2.type = "triangle";

  const gain = audioCtx.createGain();
  gain.gain.value = 0.0;
  gain.connect(filter);

  osc1.connect(gain);
  osc2.connect(gain);

  const base = 220; // A3-ish
  osc1.frequency.value = base;
  osc2.frequency.value = base * 1.005;

  const now = audioCtx.currentTime;
  gain.gain.setValueAtTime(0.0, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 1.2);

  osc1.start();
  osc2.start();

  // Slow chord-ish movement via detune/frequency steps
  const progression = [0, 3, 5, 7, 5, 3];
  let idx = 0;

  const intervalMs = 1800;
  const timer = window.setInterval(() => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    const semitone = progression[idx % progression.length];
    const freq = base * Math.pow(2, semitone / 12);
    osc1.frequency.setTargetAtTime(freq, t, 0.12);
    osc2.frequency.setTargetAtTime(freq * 1.005, t, 0.12);
    idx += 1;
  }, intervalMs);

  musicNodes = { master, filter, osc1, osc2, gain, timer };
}

function stopBackgroundMusic() {
  if (!audioCtx || !musicNodes) return;

  const now = audioCtx.currentTime;
  musicNodes.gain.gain.cancelScheduledValues(now);
  musicNodes.gain.gain.setTargetAtTime(0.0001, now, 0.15);

  window.clearInterval(musicNodes.timer);

  // Stop a bit later to allow fade.
  setTimeout(() => {
    try {
      musicNodes.osc1.stop();
      musicNodes.osc2.stop();
    } catch {
      // ignore
    }
    musicNodes = null;
  }, 450);
}

function setBusy(next) {
  isBusy = next;
  shutterBtn.classList.toggle("is-disabled", next);
}

function flash() {
  flashEl.classList.remove("is-flashing");
  // Force reflow so the animation can retrigger.
  void flashEl.offsetWidth;
  flashEl.classList.add("is-flashing");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function typeParagraphs(
  paragraphs,
  { charDelayMs = 26, paragraphPauseMs = 520 } = {},
) {
  typingAbortController = new AbortController();
  const { signal } = typingAbortController;

  typedTextEl.textContent = "";

  for (let pIndex = 0; pIndex < paragraphs.length; pIndex += 1) {
    const paragraph = paragraphs[pIndex] ?? "";

    for (let i = 0; i < paragraph.length; i += 1) {
      if (signal.aborted) return;
      typedTextEl.textContent += paragraph[i];
      await sleep(charDelayMs);
    }

    if (pIndex < paragraphs.length - 1) {
      typedTextEl.textContent += "\n\n";
      await sleep(paragraphPauseMs);
    }
  }
}

function abortTyping() {
  if (typingAbortController) {
    typingAbortController.abort();
    typingAbortController = null;
  }
}

function resetUI() {
  abortTyping();

  polaroidEl.hidden = true;
  polaroidEl.classList.remove("is-printing");
  typedTextEl.textContent = "";

  replayBtn.hidden = true;
}

async function shoot() {
  if (isBusy) return;

  setBusy(true);
  resetUI();

  // Start audio on user gesture (required by browsers)
  ensureAudio();
  if (audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      // ignore
    }
  }

  // Start MP3 backsound (safe to call on click gesture)
  await startBgmMuted();

  // SFX + flash
  playClick(0);
  flash();
  playFlashWhoosh(0.02);

  // Delay, then print polaroid
  await sleep(260);

  // Fade-in backsound right when polaroid starts to come out
  fadeBgmTo(0.6, 900);

  polaroidEl.hidden = false;
  polaroidEl.classList.add("is-printing");

  // Wait for print animation to finish
  await sleep(1500);

  // Typing message
  await typeParagraphs(MESSAGE_PARAGRAPHS);

  // Show replay
  replayBtn.hidden = false;
  setBusy(false);
}

shutterBtn.addEventListener("click", () => {
  void shoot();
});

replayBtn.addEventListener("click", () => {
  if (isBusy) return;
  void shoot();
});

// Safety: stop music if tab is hidden (optional, keeps it polite)
document.addEventListener("visibilitychange", () => {
  if (!bgmEl) return;
  if (document.hidden) {
    stopBgmFade();
    try {
      bgmEl.pause();
    } catch {
      // ignore
    }
  }
});
