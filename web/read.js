// 讀 Read room: one short reading for each place on the road, told as our own journey.
// Old way: 朗讀 lǎngdú, read aloud. Read it first by yourself, then check:
// show the pinyin, hear it, show the meaning. Tap any word to hear it alone.
// Gold characters are palace stations; a full lantern means you have visited it.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const R = window.RicciRead = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let show = "none", only = false, shelf = "road"; // show: none | py | all; shelf: road | friend
  const SHELF = () => shelf === "friend" ? (D.friendship || []) : (D.readings || []);
  const byChar = Object.fromEntries(ST.map((s, i) => [s.char, i]));

  function ready(r, lit) {
    return r.tokens.every(t => t.punct || t.heads.every(c => lit[ST[byChar[c]].n]));
  }

  function card(r, ctx) {
    const lit = ctx.prog().lit, p = D.places.find(x => x.id === r.place) || {id: r.place, zh: "交友論", en: `On Friendship · maxim ${r.n}`};
    const read = (ctx.prog().read || {})[r.place] || 0;
    // punctuation rides on the word before it, so a line never starts with "，"
    const parts = [];
    r.tokens.forEach((t, k) => {
      if (t.punct) { if (parts.length) parts[parts.length - 1].p += t.w; return; }
      const chars = [...t.w].map(c => byChar[c] === undefined ? c
        : `<span class="rh${lit[ST[byChar[c]].n] ? " lit" : ""}" data-i="${byChar[c]}">${c}</span>`).join("");
      parts.push({k, chars, py: t.py, p: ""});
    });
    const words = parts.map(x => `<span class="rw" data-k="${x.k}"><span class="rz">${x.chars}<span class="rp">${x.p}</span></span><span class="rpy">${ctx.toned(x.py)}</span></span>`).join("");
    return `<article class="rcard${ready(r, lit) ? " ready" : ""}${p.id === ST[ctx.cur()].place ? " here" : ""}" data-place="${r.place}">
      <div class="rwhere">${esc(p.zh)} ${esc(p.en)}${ready(r, lit) ? ' <span class="rready">🏮 all its palace characters lit</span>' : ""}${read ? ` <span class="spoke">📖 ${read}</span>` : ""}</div>
      
      <div class="rline">${words}</div>
      <div class="ren">${esc(r.en)}</div>
      <div class="rgloss hint"></div>
      <div class="rctl"><button class="rshow" title="Show pinyin">拼</button><button class="rmean" title="Show meaning">意</button><button class="rdone" title="I read it aloud">✓ Read</button></div>
      ${r.note ? `<details class="rnote"><summary>📜 History</summary>${esc(r.note)} <i>(${esc(r.source)})</i></details>` : ""}
    </article>`;
  }

  R.shelf = v => { shelf = v; };
  let focus = 0; // a maxim to scroll to, set from a station card
  R.maxim = n => { shelf = "friend"; only = false; focus = n; };
  // Ricci's own lines that use a station's character, shortest first
  R.maximsFor = ch => (D.friendship || []).filter(r => r.zh.includes(ch)).sort((a, b) => a.zh.length - b.zh.length || a.n - b.n);
  const cards = (list, ctx, friend) => !friend ? list.map(r => card(r, ctx)).join("")
    : (D.threads || []).map(t => { const l = list.filter(r => r.thread === t.id);
      return l.length ? `<h3 class="thread">🧵 ${esc(t.zh)} <span>${esc(t.en)}</span></h3>` + l.map(r => card(r, ctx)).join("") : ""; }).join("");
  R.draw = function (el, ctx) {
    const lit = ctx.prog().lit;
    const all = SHELF(), friend = shelf === "friend";
    const list = all.filter(r => (friend || ctx.visible(r.place)) && (!only || ready(r, lit)));
    const nReady = all.filter(r => ready(r, lit)).length;
    el.innerHTML = `<div class="speakhead"><b>讀 Read aloud</b> <span class="hint">朗讀 lǎngdú: read each line aloud by yourself first, then check it. Tap a word to hear it alone; tap a gold character to visit its station.</span>
      <span class="wbar"><button id="rnone" class="${show === "none" ? "on" : ""}">Characters only</button><button id="rpy" class="${show === "py" ? "on" : ""}">+ Pinyin</button><button id="rall" class="${show === "all" ? "on" : ""}">+ Meaning</button>
      <button id="ronly" class="${only ? "on" : ""}">🏮 Ready only (${nReady})</button></span></div>
      <div class="wbar shelves"><button id="sRoad" class="${friend ? "" : "on"}">🛤 我們的路 Our road</button><button id="sFriend" class="${friend ? "on" : ""}">🤝 交友論 Ricci's On Friendship</button></div>
      ${friend ? `<div class="note fintro">Ricci wrote 交友論, his first book in Chinese, in Nanchang in 1595 for a prince of the Ming house: a hundred short sayings on friendship. Here are ${all.length} of them, in his own classical Chinese (文言), with our own plain English. The six threads are our grouping, not his order; they end on peace. Classical Chinese is terse: one character often does the work of a modern two-character word (友 for 朋友). Typed from a modern edition and checked against a second copy (Wikisource): 38 of 42 match exactly, and the four that differ (11, 27, 80, 88) are noted on their cards.</div>`
        : (D.readings || []).some(r => !r.native_check) ? '<div class="verify" style="width:100%;margin:-.4rem 0 .8rem">⚠️ These sentences are our own, written for the palace; a native speaker check is welcome.</div>' : ""}
      <div class="rgrid show-${show}">${cards(list, ctx, friend) || '<p class="hint">No reading is ready yet: light the lanterns of a place first (walk its stations).</p>'}</div>`;
    const redraw = () => R.draw(el, ctx);
    el.querySelector("#rnone").onclick = () => { show = "none"; redraw(); };
    el.querySelector("#rpy").onclick = () => { show = "py"; redraw(); };
    el.querySelector("#rall").onclick = () => { show = "all"; redraw(); };
    el.querySelector("#ronly").onclick = () => { only = !only; redraw(); };
    el.querySelector("#sRoad").onclick = () => { shelf = "road"; redraw(); };
    el.querySelector("#sFriend").onclick = () => { shelf = "friend"; redraw(); };
    el.querySelectorAll(".rcard").forEach(c => {
      const r = all.find(x => x.place === c.dataset.place);
      c.querySelector(".rctl").prepend(window.RicciSpeak.recorder(r.zh, ctx, true));
      c.querySelector(".rshow").onclick = () => c.classList.toggle("py");
      c.querySelector(".rmean").onclick = () => c.classList.toggle("mean");
      c.querySelector(".rdone").onclick = e => { ctx.readIt(r.place); e.target.textContent = "✓ 好"; };
      c.querySelectorAll(".rw").forEach(w => w.onclick = ev => {
        const t = r.tokens[+w.dataset.k];
        if (ev.target.classList.contains("rh")) { ctx.go(+ev.target.dataset.i); return; }
        ctx.say(t.w);
        c.querySelector(".rgloss").innerHTML = `<b>${esc(t.w)}</b> ${ctx.toned(t.py)} · ${esc(t.en)}`;
      });
    });
    if (focus) {
      const f = el.querySelector(`.rcard[data-place="f${focus}"]`); focus = 0;
      if (f) { f.classList.add("mean", "py", "focus"); if (f.scrollIntoView) f.scrollIntoView({block: "center"}); return; }
    }
    const here = el.querySelector(".rcard.here");
    if (here && here.scrollIntoView && ctx.scroll) here.scrollIntoView({block: "nearest"});
  };
})();
