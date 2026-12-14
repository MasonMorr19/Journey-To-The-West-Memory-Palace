// ✍ Write room: stroke order, then three old ways of practising by hand.
//   描紅 miáohóng  trace over the red model
//   臨帖 líntiè    copy with only the grid (the model shown beside you)
//   默寫 mòxiě     write from memory
// plus a free brush, like the Baybayin trace in Diwa.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const W = window.RicciWrite = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const MODES = {
    trace: {zh: "描紅", py: "miáohóng", en: "Trace over the model", outline: true, hint: 1},
    copy: {zh: "臨帖", py: "líntiè", en: "Copy it, model beside you", outline: false, hint: 3, model: true},
    memory: {zh: "默寫", py: "mòxiě", en: "Write it from memory", outline: false, hint: 3},
    brush: {zh: "自由", py: "zìyóu", en: "Free brush", brush: true},
  };
  let ch = null, mode = "trace", quiz = null;
  const BOX = () => Math.max(200, Math.min(300, (window.innerWidth || 1024) - 60));

  // stroke-order picture: strokes 1..k, the newest in red (hanzi-writer data: 1024 box, y up)
  function frame(strokes, k, size) {
    const paths = strokes.slice(0, k).map((d, i) => `<path d="${d}" fill="${i === k - 1 ? "#c0392b" : "#1f1c18"}"/>`).join("");
    const ghost = strokes.slice(k).map(d => `<path d="${d}" fill="#e6dcc6"/>`).join("");
    return `<svg width="${size}" height="${size}" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#f3ead3"/>
      <g stroke="#e3b9b2" stroke-width="6" stroke-dasharray="30 30"><line x1="0" y1="512" x2="1024" y2="512"/><line x1="512" y1="0" x2="512" y2="1024"/></g>
      <g transform="translate(0,900) scale(1,-1)">${ghost}${paths}</g></svg>`;
  }

  function grid(svg) { // 米字格
    if (!svg) return;
    const ns = "http://www.w3.org/2000/svg", g = document.createElementNS(ns, "g"), n = svg.getAttribute("width") || 300;
    [[0, n / 2, n, n / 2], [n / 2, 0, n / 2, n], [0, 0, n, n], [n, 0, 0, n]].forEach(([a, b, c, d]) => {
      const l = document.createElementNS(ns, "line");
      l.setAttribute("x1", a); l.setAttribute("y1", b); l.setAttribute("x2", c); l.setAttribute("y2", d);
      l.setAttribute("stroke", "#e3b9b2"); l.setAttribute("stroke-dasharray", "6 6");
      g.appendChild(l);
    });
    svg.insertBefore(g, svg.firstChild);
  }

  W.draw = function (el, ctx) {
    const s = ST[ctx.cur()];
    if (!ch || !(ch === s.char || (D.chars[s.char].parts || []).includes(ch))) ch = s.char;
    const c = D.chars[ch], strokes = c.strokes.strokes, m = MODES[mode];
    const picks = [s.char, ...(D.chars[s.char].parts || []).filter(x => D.chars[x] && D.chars[x].strokes)];
    el.innerHTML = `<div class="cols3"><div>
      <div class="wbar">
        <button id="wprev">◀</button>
        ${picks.map(x => `<button class="wpick ${x === ch ? "on" : ""}" data-c="${x}">${x}</button>`).join("")}
        <button id="wnext">▶</button>
        <span class="note">Station ${s.n} · ${esc(s.gloss)} ${ch !== s.char ? "· practising the part " + ch : ""}</span>
      </div>
      <h4 class="wh">STROKE ORDER · ${strokes.length} strokes <button id="whear">🔊</button></h4>
      <div class="order">${strokes.map((_, i) => `<div class="ofr">${frame(strokes, i + 1, 72)}<small>${i + 1}</small></div>`).join("")}</div>
      </div><div>
      <div class="wmodes">${Object.entries(MODES).map(([k, v]) => `<button class="wm ${k === mode ? "on" : ""}" data-m="${k}"><b>${v.zh}</b> ${v.en}</button>`).join("")}</div>
      <div class="wpad">
        ${m.model ? `<div class="wmodel">${frame(strokes, strokes.length, 150)}<small>model</small></div>` : ""}
        <div id="wbox" class="wbox" style="width:${BOX()}px;height:${BOX()}px"></div>
      </div></div><div>
        <div class="wside">
          <div id="wmsg" class="wmsg" aria-live="polite"></div>
          <button id="wagain">↺ Again</button>
          ${m.brush ? "" : '<button id="wshow">👁 Show me</button>'}
          <p class="note">${m.brush ? "Draw over the faint character with your finger or mouse." : "Draw each stroke in order, with your finger or mouse. A wrong stroke fades; after " + (m.hint === 1 ? "one miss" : m.hint + " misses") + " the next stroke flashes as a hint."}</p>
        </div>
      </div></div>`;
    el.querySelectorAll(".wpick").forEach(b => b.onclick = () => { ch = b.dataset.c; W.draw(el, ctx); });
    el.querySelectorAll(".wm").forEach(b => b.onclick = () => { mode = b.dataset.m; W.draw(el, ctx); });
    el.querySelector("#wprev").onclick = () => { ch = null; ctx.step(-1); };
    el.querySelector("#wnext").onclick = () => { ch = null; ctx.step(1); };
    el.querySelector("#whear").onclick = () => ctx.say(ch);
    el.querySelector("#wagain").onclick = () => W.draw(el, ctx);
    if (m.brush) return brush(el, c);
    const msg = el.querySelector("#wmsg");
    msg.textContent = `Stroke 1 of ${strokes.length}`;
    quiz = HanziWriter.create("wbox", ch, {
      width: BOX(), height: BOX(), padding: Math.round(BOX() / 15), showOutline: m.outline, showCharacter: false,
      strokeColor: "#1f1c18", outlineColor: "#efb7ae", highlightColor: "#d9a845", drawingColor: "#1f1c18",
      drawingWidth: 26, showHintAfterMisses: m.hint, charDataLoader: (x, done) => done(D.chars[x].strokes)
    });
    grid(el.querySelector("#wbox svg"));
    el.querySelector("#wshow").onclick = () => quiz.animateCharacter();
    quiz.quiz({
      onCorrectStroke: d => { msg.textContent = `✓ Stroke ${d.strokeNum + 1} of ${strokes.length}`; },
      onMistake: d => { msg.textContent = `Not quite: stroke ${d.strokeNum + 1} (${d.mistakesOnStroke} ${d.mistakesOnStroke === 1 ? "try" : "tries"})`; },
      onComplete: d => {
        msg.innerHTML = `<b>${ch}</b> written, ${d.totalMistakes ? d.totalMistakes + " slip" + (d.totalMistakes > 1 ? "s" : "") : "no slips"}. 🖌`;
        ctx.say(ch); ctx.wrote(ch, mode, d.totalMistakes);
      }
    });
  };

  function brush(el, c) {
    const box = el.querySelector("#wbox");
    box.innerHTML = `<canvas width="300" height="300" style="touch-action:none;display:block;width:${BOX()}px;height:${BOX()}px"></canvas>`;
    const cv = box.firstChild, cx = cv.getContext("2d");
    const paint = () => {
      cx.fillStyle = "#f3ead3"; cx.fillRect(0, 0, 300, 300);
      cx.strokeStyle = "#e3b9b2"; cx.setLineDash([6, 6]); cx.lineWidth = 1;
      [[0, 150, 300, 150], [150, 0, 150, 300], [0, 0, 300, 300], [300, 0, 0, 300]].forEach(([a, b, x, y]) => { cx.beginPath(); cx.moveTo(a, b); cx.lineTo(x, y); cx.stroke(); });
      cx.setLineDash([]);
      cx.save(); cx.translate(20, 20 + 260 * 900 / 1024); cx.scale(260 / 1024, -260 / 1024);
      cx.fillStyle = "rgba(192,57,43,.18)";
      c.strokes.strokes.forEach(d => cx.fill(new Path2D(d)));
      cx.restore();
    };
    paint();
    let on = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
    cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); cx.beginPath(); cx.moveTo(x, y); cx.strokeStyle = "#1f1c18"; cx.lineWidth = 12; cx.lineCap = cx.lineJoin = "round"; };
    cv.onpointermove = e => { if (!on) return; const [x, y] = pos(e); cx.lineTo(x, y); cx.stroke(); };
    cv.onpointerup = cv.onpointercancel = () => { on = false; };
    el.querySelector("#wagain").onclick = paint;
    el.querySelector("#wmsg").textContent = "Free brush: no checking, just the hand.";
  }
})();
