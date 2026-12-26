// 🍵 Review room: 溫習 wēnxí, "warm up what you learned". 溫故而知新 (Analects 2.11).
// A character comes back after 1, 2, 4, 8, then every 16 days. Forgetting sends it back to 1.
// You judge yourself. A round is ten at most, taken in road order; what waits longer just waits.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const R = window.RicciReview = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const PL = Object.fromEntries(D.places.map(p => [p.id, p]));
  const GAPS = R.GAPS = [1, 2, 4, 8, 16], ROUND = 10;
  const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  let round = null, shown = false, hint = false, slips = 0, total = 0, day = 0;

  // prog.review[char] = {s: step in GAPS (-1 = start over), due: day number}
  R.start = (prog, ch) => { prog.review = prog.review || {}; if (!prog.review[ch]) prog.review[ch] = {s: 0, due: today() + GAPS[0]}; };
  R.grade = (e, ok, now) => {
    if (!ok) return {s: -1, due: now};
    const s = Math.min((e ? e.s : -1) + 1, GAPS.length - 1);
    return {s, due: now + GAPS[s]};
  };
  // characters lit before this room existed have no entry yet: they are ready now
  const met = prog => ST.map((s, i) => i).filter(i => prog.lit[ST[i].n]);
  const entry = (prog, i) => (prog.review || {})[ST[i].char];
  const dueOf = (prog, i) => { const e = entry(prog, i); return e ? e.due : 0; };
  R.ready = prog => met(prog).filter(i => dueOf(prog, i) <= today());

  function begin(prog) {
    round = R.ready(prog).sort((a, b) => dueOf(prog, a) - dueOf(prog, b) || a - b).slice(0, ROUND).sort((a, b) => a - b);
    total = round.length; slips = 0; shown = hint = false; day = today();
  }

  // the question changes as the character settles: see it, then hear it, then find it in its place
  const face = (prog, i) => { const e = entry(prog, i); return ["see", "hear", "place"][Math.max(0, e ? e.s : 0) % 3]; };

  function shelves(prog) {
    const at = GAPS.map(() => []);
    met(prog).forEach(i => { const e = entry(prog, i); at[Math.max(0, e ? e.s : 0)].push(i); });
    return `<div class="section"><h4>YOUR LANTERNS · the longer the gap, the steadier the light</h4>
      <div class="shelves5">${at.map((l, k) => `<div class="shelf" style="--glow:${(k + 1) / 5}"><b>🏮 ${GAPS[k]} day${k ? "s" : ""}</b><div class="chips">${l.map(i => `<button class="chip lit" data-i="${i}" title="${esc(ST[i].gloss)}">${ST[i].char}</button>`).join("") || '<span class="hint">none yet</span>'}</div></div>`).join("")}</div></div>`;
  }

  function rest(el, ctx) {
    const prog = ctx.prog(), known = met(prog), more = R.ready(prog).length;
    const next = known.length ? Math.min(...known.map(i => dueOf(prog, i))) - today() : 0;
    const msg = total ? `🍵 Round done: ${total} character${total > 1 ? "s" : ""} warmed${slips ? `, ${slips} to meet again tomorrow` : ""}.` : "🍵 Nothing to warm up today.";
    el.innerHTML = head() + `<div class="revdone"><div class="gloss">${msg}</div>
      <p class="hint">${more ? "More are ready if you feel like it. They will also wait." : next === 1 ? "The next ones come back tomorrow. Walk on and light new lanterns." : `The next ones come back in ${next} days. Walk on and light new lanterns.`}</p>
      <div class="controls">${more ? '<button id="rvMore" class="on">Another round</button>' : ""}<button id="rvWalk">🏛 Back to the palace</button></div></div>` + shelves(prog);
    if (more) el.querySelector("#rvMore").onclick = () => { begin(prog); R.draw(el, ctx); };
    el.querySelector("#rvWalk").onclick = () => ctx.go(ctx.cur());
    chips(el, ctx);
  }
  const chips = (el, ctx) => el.querySelectorAll(".chip").forEach(b => b.onclick = () => ctx.go(+b.dataset.i));
  const head = () => `<div class="speakhead"><b>🍵 溫習 Review</b> <span class="hint">溫故而知新: warm up the old, and you learn the new.</span></div>`;

  function rate(el, ctx, ok) {
    const prog = ctx.prog(), i = round.shift(), ch = ST[i].char, e = entry(prog, i);
    if (!ok) { round.push(i); if (!e || e.s !== -1 || e.due !== today()) slips++; }
    ctx.reviewed(ch, R.grade(e, ok, today()));
    shown = hint = false; R.draw(el, ctx);
    const top = el.querySelector(".revcard,.revdone"); // the next card starts at its question
    if (top.getBoundingClientRect().top < parseFloat(getComputedStyle(top).scrollMarginTop)) top.scrollIntoView();
  }

  R.draw = function (el, ctx) {
    const prog = ctx.prog();
    if (!round || day !== today() || (!round.length && !total)) begin(prog);
    if (!round.length) { rest(el, ctx); return; }
    const i = round[0], s = ST[i], p = PL[s.place], f = face(prog, i), w = D.words[s.word];
    const where = `${esc(p.zh)} ${esc(p.en)} · ${esc(s.hook)}`;
    const ask = {
      see: `<div class="revask">Say it aloud. What does it mean?</div><div class="sbig">${s.char}</div>`,
      hear: `<div class="revask">Listen. Which character is it? Write it with your finger.</div><div class="reading">${ctx.toned(s.reading)}</div><button id="rvPlay">🔊 Hear</button>`,
      place: `<div class="revask">Stand in the palace. Which character waits here? Write it with your finger.</div><div class="gloss">${where}</div><div class="reading small">${esc(s.gloss)}</div>`
    }[f];
    const picture = f === "see" ? s.picture : s.picture.replaceAll(s.char, "？");
    el.innerHTML = head() + `<div class="revcard">
      <div class="lbar revbar" role="progressbar" aria-label="This round" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${total - round.length}"><i style="width:${100 * (total - round.length) / total}%"></i></div>
      ${ask}
      ${shown ? `<div class="revans">${f === "see" ? "" : `<div class="sbig">${s.char}</div>`}
          <div class="reading">${ctx.toned(s.reading)} <button id="rvSay">🔊</button></div><div class="gloss">${esc(s.gloss)}</div>
          <div class="controls"><button id="rvNo" class="big">再 Again</button><button id="rvYes" class="big on">記得 I remembered</button></div>
          <div class="word">${esc(s.word)}<span class="py">${ctx.toned(w.pinyin)}</span><span class="en">${esc(w.en)}</span></div>
          <div class="hint">${where}</div><div class="picture">${esc(s.picture)}</div></div>`
      : `${hint ? `<div class="picture">${f === "see" ? where + "<br>" : ""}${esc(picture)}</div>` : ""}
        <div class="controls"><button id="rvShow" class="big on">Show me</button>${hint ? "" : '<button id="rvHint" class="big">🏛 Walk there (hint)</button>'}</div>`}
      </div>`;
    const on = (id, fn) => { const b = el.querySelector(id); if (b) b.onclick = fn; };
    on("#rvPlay", () => ctx.say(s.char)); on("#rvSay", () => ctx.say(s.char));
    on("#rvHint", () => { hint = true; R.draw(el, ctx); });
    on("#rvShow", () => { shown = true; R.draw(el, ctx); ctx.say(s.char); });
    on("#rvNo", () => rate(el, ctx, false)); on("#rvYes", () => rate(el, ctx, true));
  };
  // Space shows the answer; then 1 = again, 2 = remembered
  R.key = e => {
    const press = id => { const b = document.querySelector(id); if (b) { e.preventDefault(); b.click(); } };
    if (e.key === " " && !e.target.closest("button,select")) press("#rvShow");
    else if (e.key === "1") press("#rvNo"); else if (e.key === "2") press("#rvYes");
  };
})();
