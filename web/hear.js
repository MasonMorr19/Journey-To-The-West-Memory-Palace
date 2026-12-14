// 聽 Hear room: hear first, then find the character; and a tone trainer.
// Old way: the teacher says it, the pupil repeats and points. No timers, no scores that punish.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const H = window.RicciHear = {};
  let mode = "char", target = null, choices = [], answered = false, rng = Date.now() % 9973;
  const rand = n => { rng = (rng * 16807) % 2147483647; return rng % n; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const CONTOUR = {1: "M10 12 L90 12", 2: "M10 46 L90 10", 3: "M10 30 Q35 62 55 58 T90 18", 4: "M10 10 L90 56", 5: "M40 40 L60 40"};
  const TONE_NAME = {1: "high and level", 2: "rising", 3: "dips, then rises", 4: "falling", 5: "light"};

  function toneOf(py) {
    const m = {1:"āēīōūǖ",2:"áéíóúǘ",3:"ǎěǐǒǔǚ",4:"àèìòùǜ"};
    for (const t in m) for (const ch of m[t]) if (py.includes(ch)) return +t;
    return 5;
  }
  const plain = py => py.normalize("NFD").replace(/[̀-ͯ]/g, "");
  function contour(t, cls) {
    return `<svg class="${cls || "contour"}" viewBox="0 0 100 64" aria-label="tone ${t}"><line x1="5" y1="60" x2="95" y2="60" stroke="#d9cdb3"/><path d="${CONTOUR[t]}" class="t${t}" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
  }
  H.contour = contour; H.toneOf = toneOf;

  function pick() {
    target = ST[rand(ST.length)];
    const t = toneOf(target.reading), init = plain(target.reading)[0];
    // distractors: same tone or same first sound first, so the ear has to listen
    const pool = ST.filter(s => s !== target).map(s => ({s, score: (toneOf(s.reading) === t ? 2 : 0) + (plain(s.reading)[0] === init ? 1 : 0) + rand(3) / 10}));
    pool.sort((a, b) => b.score - a.score);
    choices = [target, ...pool.slice(0, 3).map(x => x.s)];
    for (let i = choices.length - 1; i > 0; i--) { const j = rand(i + 1); [choices[i], choices[j]] = [choices[j], choices[i]]; }
    answered = false;
  }

  H.draw = function (el, say, go) {
    if (!target) pick();
    const t = toneOf(target.reading);
    const body = mode === "char"
      ? `<p class="hint">Listen, then touch the character you heard. Say it aloud as you touch it.</p>
         <div class="hearchoices">${choices.map((s, i) => `<button class="hc" data-i="${i}">${s.char}</button>`).join("")}</div>`
      : `<p class="hint">Listen to the voice: is it high and level, rising, dipping, or falling?</p>
         <div class="hearchoices">${[1, 2, 3, 4].map(k => `<button class="tc" data-t="${k}">${contour(k)}<small>tone ${k}<br>${TONE_NAME[k]}</small></button>`).join("")}</div>`;
    el.innerHTML = `
      <div class="hearbar"><button id="hmc" class="${mode === "char" ? "on" : ""}">Which character?</button>
        <button id="hmt" class="${mode === "tone" ? "on" : ""}">Which tone?</button></div>
      <div class="hearplay"><button id="hplay" class="big">🔊 Hear it</button><button id="hslow">🐢 Slowly</button><button id="hnext">Next ▶</button></div>
      ${body}<div id="hres" aria-live="polite"></div>`;
    const play = rate => say(target.char, rate);
    el.querySelector("#hplay").onclick = () => play(0.8);
    el.querySelector("#hslow").onclick = () => play(0.5);
    el.querySelector("#hnext").onclick = () => { pick(); H.draw(el, say, go); play(0.8); };
    el.querySelector("#hmc").onclick = () => { mode = "char"; H.draw(el, say, go); };
    el.querySelector("#hmt").onclick = () => { mode = "tone"; H.draw(el, say, go); };
    const show = ok => {
      answered = true;
      const p = D.places.find(x => x.id === target.place);
      el.querySelector("#hres").innerHTML = `<div class="hearres ${ok ? "ok" : "no"}">
        <span class="bigch">${target.char}</span>
        <div><div class="reading"><span class="t${t}">${esc(target.reading)}</span> ${contour(t, "contour small")}</div>
        <div>${esc(target.gloss)} · ${TONE_NAME[t]} tone</div>
        <div class="note">${ok ? "Yes, it" : "Listen once more: it"} lives at station ${target.n}, ${esc(p.en)} (${esc(target.hook)}).</div>
        <button id="hgo">Go to its station</button></div></div>`;
      el.querySelector("#hgo").onclick = () => go(ST.indexOf(target));
    };
    el.querySelectorAll(".hc").forEach(b => b.onclick = () => {
      if (answered) return;
      const s = choices[+b.dataset.i], ok = s === target;
      b.classList.add(ok ? "right" : "wrong");
      if (!ok) { say(s.char, 0.8); el.querySelectorAll(".hc").forEach(x => { if (choices[+x.dataset.i] === target) x.classList.add("right"); }); }
      show(ok);
    });
    el.querySelectorAll(".tc").forEach(b => b.onclick = () => {
      if (answered) return;
      const ok = +b.dataset.t === t;
      b.classList.add(ok ? "right" : "wrong");
      if (!ok) el.querySelector(`.tc[data-t="${t}"]`)?.classList.add("right");
      show(ok);
    });
  };
})();
