// 🧱 Build room: 造句 zàojù, "make a sentence" from word tiles, along the road's readings.
//   排 pái  Arrange: hear the line (or read its meaning) and put the word tiles in order
//   填 tián Fill:    one palace word is missing; choose it from four
// Old way: pupils copied model lines and rebuilt them from memory before writing their own.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const B = window.RicciBuild = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let mode = "arrange", idx = null, placed = [], pool = [], done = false, slips = 0, gap = null, choices = [];
  let rng = 1 + (Date.now() % 9973);
  const rand = n => { rng = (rng * 16807) % 2147483647; return rng % n; };
  const words = r => r.tokens.map((t, k) => ({...t, k})).filter(t => !t.punct);

  function shuffled(list) {
    const a = list.slice();
    for (let tries = 0; tries < 8; tries++) {
      for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
      if (a.length < 2 || a.some((x, i) => x.k !== list[i].k)) break;
    }
    return a;
  }

  function start(ctx, r) {
    placed = []; done = false; slips = 0;
    pool = shuffled(words(r));
    // fill: hide one word that holds a palace character; three others from the rest of the road
    const cand = words(r).filter(t => t.heads.length);
    gap = cand.length ? cand[rand(cand.length)] : words(r)[0];
    const others = [];
    D.readings.forEach(x => words(x).forEach(t => { if (t.heads.length && !words(r).some(o => o.w === t.w) && !others.some(o => o.w === t.w)) others.push(t); }));
    const pick = [];
    while (pick.length < 3 && others.length) pick.push(others.splice(rand(others.length), 1)[0]);
    choices = shuffled([gap, ...pick].map((t, k) => ({...t, k: k})));
  }

  function list(ctx) { return D.readings.filter(r => ctx.visible(r.place)); }

  B.draw = function (el, ctx) {
    const rs = list(ctx);
    if (!rs.length) { el.innerHTML = '<p class="hint">No readings on this walk.</p>'; return; }
    const here = ST[ctx.cur()].place;
    if (idx === null || !rs.includes(D.readings[idx])) { idx = D.readings.indexOf(rs.find(r => r.place === here) || rs[0]); start(ctx, D.readings[idx]); }
    const r = D.readings[idx], p = D.places.find(x => x.id === r.place);
    const built = (ctx.prog().built || {})[r.place] || 0;
    const line = r.tokens.map(t => t.punct ? t.w : `<span class="rw"><span class="rz">${esc(t.w)}</span><span class="rpy" style="display:block">${ctx.toned(t.py)}</span></span>`).join("");
    let work;
    if (mode === "arrange") {
      work = `<div class="bans${done ? " ok" : ""}" id="bans">${placed.map((t, i) => `<button class="tile" data-a="${i}">${esc(t.w)}</button>`).join("") || '<span class="hint">Tap the tiles below in order.</span>'}</div>
        <div class="bpool">${pool.map((t, i) => `<button class="tile" data-p="${i}">${esc(t.w)}</button>`).join("")}</div>`;
    } else {
      const shown = r.tokens.map((t, k) => t.punct ? t.w : k === gap.k ? `<span class="bgap">${done ? esc(t.w) : "？"}</span>` : esc(t.w)).join("");
      work = `<div class="bline">${shown}</div><div class="bpool">${choices.map((t, i) => `<button class="tile" data-c="${i}">${esc(t.w)}</button>`).join("")}</div>`;
    }
    el.innerHTML = `<div class="speakhead"><b>🧱 造句 Build</b> <span class="hint">Rebuild each line of the road from its words. Listen first if you like; the meaning is your guide.</span>
      <span class="wbar"><button id="bA" class="${mode === "arrange" ? "on" : ""}">排 Arrange</button><button id="bF" class="${mode === "fill" ? "on" : ""}">填 Fill the gap</button></span></div>
      <div class="cols3">
      <div class="scol" id="bhead" data-place="${r.place}"><h4>${esc(p.zh)} ${esc(p.en)} · line ${rs.indexOf(r) + 1} of ${rs.length}</h4>
        <div class="gloss">${esc(r.en)}</div>
        <div class="rec"><button id="blisten">🔊 Listen</button><button id="bslow">🐢</button></div>
        ${built ? `<span class="spoke">🧱 ${built}</span>` : ""}
        <div class="wbar" style="margin-top:.8rem"><button id="bprev">◀ Line</button><button id="bnext">Line ▶</button><button id="bnew">🔀 Shuffle</button></div></div>
      <div class="scol"><h4>${mode === "arrange" ? "PUT THE WORDS IN ORDER" : "WHICH WORD IS MISSING?"}</h4>${work}<div class="wmsg" id="bmsg"></div></div>
      <div class="scol bres"${done ? "" : " hidden"}><h4>THE LINE</h4><div class="rline">${line}</div>
        ${r.note ? `<div class="note">📜 ${esc(r.note)} <i>(${esc(r.source)})</i></div>` : ""}
        ${r.native_check ? "" : '<div class="verify">⚠️ our own sentence: a native speaker check is welcome</div>'}
        <div class="note">Another word order can sometimes be right too; this checks against the palace's line.</div></div>
      </div>`;
    const redraw = () => B.draw(el, ctx), msg = t => { el.querySelector("#bmsg").innerHTML = t; };
    const move = d => { const i = (rs.indexOf(r) + d + rs.length) % rs.length; idx = D.readings.indexOf(rs[i]); start(ctx, rs[i]); redraw(); };
    el.querySelector("#bA").onclick = () => { mode = "arrange"; start(ctx, r); redraw(); };
    el.querySelector("#bF").onclick = () => { mode = "fill"; start(ctx, r); redraw(); };
    el.querySelector("#blisten").onclick = () => ctx.say(r.zh);
    el.querySelector("#bslow").onclick = () => ctx.say(r.zh, 0.6);
    el.querySelector("#bprev").onclick = () => move(-1);
    el.querySelector("#bnext").onclick = () => move(1);
    el.querySelector("#bnew").onclick = () => { start(ctx, r); redraw(); };
    const finish = () => { done = true; ctx.builtIt(r.place); redraw(); ctx.say(r.zh); el.querySelector("#bmsg").innerHTML = slips ? `✓ 好 Built, after ${slips} slip${slips > 1 ? "s" : ""}.` : "✓ 好 Built first time. 🏮"; };
    el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
      if (done) return;
      placed.push(pool.splice(+b.dataset.p, 1)[0]);
      if (pool.length) { redraw(); return; }
      const want = words(r);
      const bad = placed.findIndex((t, i) => t.w !== want[i].w);
      if (bad < 0) { finish(); return; }
      slips++; redraw();
      el.querySelectorAll("#bans .tile")[bad].classList.add("wrong");
      msg(`Not yet: from the ${["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][bad] || bad + 1 + "th"} tile on, try again (tap a tile to send it back).`);
    });
    el.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { if (done) return; pool.push(...placed.splice(+b.dataset.a)); redraw(); });
    el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      if (done) return;
      const t = choices[+b.dataset.c];
      if (t.w === gap.w) { finish(); return; }
      slips++; b.classList.add("wrong"); b.disabled = true; ctx.say(t.w);
      msg(`${esc(t.w)} ${ctx.toned(t.py)} means “${esc(t.en.split(";")[0])}”. Try another.`);
    });
  };
})();
