(() => {
  "use strict";

  const SAMPLE_TEXTS = Object.freeze([
    "The quick brown fox jumps over the lazy dog while the sun sets behind the mountains.",
    "Programming is the art of telling another human being what one wants the computer to do.",
    "Success is not final, failure is not fatal, it is the courage to continue that counts.",
    "The only way to do great work is to love what you do and never stop learning new things.",
    "Simplicity is the soul of efficiency, and clarity of thought leads to clarity of code.",
    "Good software is written twice: once to understand the problem and once to solve it well.",
    "Small daily improvements, repeated over a long time, add up to results that surprise you.",
  ]);
  const TICK_MS = 100;
  const CHARS_PER_WORD = 5;
  const MIN_SECONDS_FOR_WPM = 1; // avoid absurd numbers in the first instant

  const $ = (id) => document.getElementById(id);
  const passageEl = $("passage");
  const input = $("input");
  const finishBtn = $("finish");
  const resultEl = $("result");

  let state = { text: "", startedAt: null, timer: null, done: false };

  /** Word-by-word accuracy, like the original Python version. */
  function wordAccuracy(original, typed) {
    const o = original.split(/\s+/);
    const t = typed.trim().split(/\s+/).filter(Boolean);
    const correct = o.reduce((n, word, i) => n + (t[i] === word ? 1 : 0), 0);
    return Math.round((correct / Math.max(o.length, 1)) * 100);
  }

  /** Character accuracy over what has been typed so far (for the live readout). */
  function charAccuracy(original, typed) {
    if (!typed.length) return 100;
    let correct = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === original[i]) correct++;
    return Math.round((correct / typed.length) * 100);
  }

  function elapsedSeconds() {
    return state.startedAt ? (performance.now() - state.startedAt) / 1000 : 0;
  }

  /** Standard WPM: correct characters / 5, per minute. */
  function wpm(original, typed, seconds) {
    if (seconds < MIN_SECONDS_FOR_WPM) return 0;
    let correct = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === original[i]) correct++;
    return Math.round(correct / CHARS_PER_WORD / (seconds / 60));
  }

  function renderPassage(typed) {
    const frag = document.createDocumentFragment();
    [...state.text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.textContent = ch;
      if (i < typed.length) span.className = typed[i] === ch ? "ok" : "no";
      else if (i === typed.length && !state.done) span.className = "cur";
      frag.append(span);
    });
    passageEl.replaceChildren(frag);
  }

  function renderStats() {
    const typed = input.value;
    const secs = elapsedSeconds();
    $("time").textContent = `${secs.toFixed(1)}s`;
    $("wpm").textContent = String(wpm(state.text, typed, secs));
    $("acc").textContent = `${charAccuracy(state.text, typed)}%`;
  }

  function pickText(previous) {
    const options = SAMPLE_TEXTS.filter((t) => t !== previous);
    return options[Math.floor(Math.random() * options.length)];
  }

  function newTest() {
    clearInterval(state.timer);
    state = { text: pickText(state.text), startedAt: null, timer: null, done: false };
    input.value = "";
    input.disabled = false;
    finishBtn.disabled = true;
    resultEl.hidden = true;
    renderPassage("");
    renderStats();
    input.focus();
  }

  function finish() {
    if (!state.startedAt || state.done) return;
    clearInterval(state.timer);
    const secs = elapsedSeconds();
    const typed = input.value;
    state = { ...state, done: true };
    input.disabled = true;
    finishBtn.disabled = true;
    renderPassage(typed);
    renderStats();

    const speed = wpm(state.text, typed, secs);
    const words = typed.trim().split(/\s+/).filter(Boolean).length;
    const heading = document.createElement("strong");
    heading.textContent = `${speed} WPM`;
    const detail = document.createElement("p");
    detail.textContent = `${secs.toFixed(1)} seconds · ${words} words typed · ${wordAccuracy(state.text, typed)}% of words exactly right`;
    resultEl.replaceChildren(heading, detail);
    resultEl.hidden = false;
  }

  input.addEventListener("input", () => {
    if (state.done) return;
    if (!state.startedAt && input.value.length) {
      state = { ...state, startedAt: performance.now(), timer: setInterval(renderStats, TICK_MS) };
      finishBtn.disabled = false;
    }
    renderPassage(input.value);
    renderStats();
    if (input.value.length >= state.text.length) finish();
  });
  input.addEventListener("paste", (e) => e.preventDefault());
  finishBtn.addEventListener("click", finish);
  $("reset").addEventListener("click", newTest);

  newTest();
})();
