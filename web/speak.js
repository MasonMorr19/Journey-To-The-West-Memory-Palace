// 說 Speak room: hear it, say it back, hear yourself next to the model.
// Old way: 跟讀 gēndú, "read after" the teacher, line by line, until the two voices match.
// Nothing is scored by a machine: you listen to both and say whether it was close.
"use strict";
(function () {
  const D = window.RICCI_DATA, ST = D.stations;
  const S = window.RicciSpeak = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let stream = null, active = null;

  async function mic() {
    if (stream) return stream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error("nomic");
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
    return stream;
  }

  // One recorder: 🔊 listen · 🎙 say it · ▶ me · 🔁 both · then 像 close / 再 again.
  // ctx: {say(text, rate) -> Promise, spoke(text, close)}
  S.recorder = function (text, ctx, compact) {
    const box = document.createElement("div");
    box.className = "rec" + (compact ? " compact" : "");
    const L = compact ? {listen: "🔊", rec: "🎙", me: "▶", both: "🔁"} : {listen: "🔊 Listen", rec: "🎙 Say it", me: "▶ Me", both: "🔁 Both"};
    box.innerHTML = `<button class="r-listen" title="Listen">${L.listen}</button><button class="r-slow" title="Slower">🐢</button><button class="r-rec" title="Say it: record yourself">${L.rec}</button>
      <button class="r-me" title="Play me" disabled>${L.me}</button><button class="r-both" title="Model, then me" disabled>${L.both}</button>
      <span class="r-rate" hidden><button class="r-ok">像 close</button><button class="r-again">再 again</button></span>
      <div class="r-msg"></div>`;
    const q = c => box.querySelector(c), msg = t => { q(".r-msg").innerHTML = t; };
    let url = null, rec = null, timer = null;
    const me = () => new Promise(res => { if (!url) return res(); const a = new Audio(url); a.onended = res; a.onerror = res; a.play().catch(res); });
    q(".r-listen").onclick = () => ctx.say(text);
    q(".r-slow").onclick = () => ctx.say(text, 0.6);
    q(".r-me").onclick = () => me();
    q(".r-both").onclick = async () => { await ctx.say(text); await new Promise(r => setTimeout(r, 350)); await me(); };
    q(".r-ok").onclick = () => { ctx.spoke(text, true); msg("像 xiàng: close. 🏮"); q(".r-rate").hidden = true; };
    q(".r-again").onclick = () => { ctx.spoke(text, false); msg("再 zài: once more. Listen, then say it again."); q(".r-rate").hidden = true; };
    function stop() { clearTimeout(timer); if (rec && rec.state === "recording") rec.stop(); }
    q(".r-rec").onclick = async () => {
      if (rec && rec.state === "recording") return stop();
      if (active && active !== stop) active();
      let s;
      try { s = await mic(); } catch (e) {
        msg("🎤 The microphone is blocked here. Open the palace with <b>run_palace.bat</b> in Chrome or Edge and allow the microphone. Saying it aloud without recording still counts.");
        return;
      }
      const chunks = [];
      rec = new MediaRecorder(s);
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        active = null;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob(chunks, {type: rec.mimeType || "audio/webm"}));
        q(".r-rec").textContent = compact ? "🎙" : "🎙 Again"; q(".r-rec").classList.remove("live");
        q(".r-me").disabled = q(".r-both").disabled = false; q(".r-rate").hidden = false;
        msg("Now press 🔁 Both: the model, then you. Was it close?");
        box.dataset.recorded = "1";
      };
      rec.start(); active = stop;
      q(".r-rec").textContent = compact ? "⏹" : "⏹ Stop"; q(".r-rec").classList.add("live");
      msg("● Listening… say it now.");
      timer = setTimeout(stop, Math.max(3000, [...text].length * 700 + 2000));
    };
    return box;
  };

  // The room: the current station's character, its word, and its place's reading, side by side.
  S.draw = function (el, ctx) {
    const s = ST[ctx.cur()], p = D.places.find(x => x.id === s.place), w = D.words[s.word];
    const r = (D.readings || []).find(x => x.place === s.place);
    const n = t => (ctx.prog().spoke || {})[t] || 0;
    const badge = t => n(t) ? `<span class="spoke">🗣 ${n(t)}</span>` : "";
    el.innerHTML = `<div class="speakhead"><b>說 Speak</b> <span class="hint">跟讀 gēndú, "read after the teacher": listen, say it back, then hear the two voices side by side.</span>
      <span class="wbar"><button id="sprev">◀</button><button id="snext">▶</button></span></div>
      <div class="cols3">
      <div class="scol" data-k="c"><h4>CHARACTER · station ${s.n}, ${esc(p.en)}</h4><div class="sbig">${s.char}</div><div class="reading">${ctx.toned(s.reading)}</div><div class="gloss">${esc(s.gloss)}</div>${badge(s.char)}</div>
      <div class="scol" data-k="w"><h4>WORD</h4><div class="sbig sw">${esc(s.word)}</div><div class="reading">${ctx.toned(w.pinyin)}</div><div class="gloss">${esc(w.en)}</div>${badge(s.word)}</div>
      <div class="scol" data-k="r"><h4>READING · ${esc(p.zh)} ${esc(p.en)}</h4>${r ? `<div class="sline">${esc(r.zh)}</div><div class="reading small">${ctx.toned(r.py)}</div><div class="gloss">${esc(r.en)}</div>${badge(r.zh)}` : '<div class="hint">No reading for this place yet.</div>'}</div>
      </div>`;
    const texts = {c: s.char, w: s.word, r: r && r.zh};
    el.querySelectorAll(".scol").forEach(col => { const t = texts[col.dataset.k]; if (t) col.appendChild(S.recorder(t, ctx)); });
    el.querySelector("#sprev").onclick = () => ctx.step(-1);
    el.querySelector("#snext").onclick = () => ctx.step(1);
  };
})();
