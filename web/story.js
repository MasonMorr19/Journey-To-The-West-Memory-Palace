// 🗺 Story room: 利瑪竇之路, Ricci's road told as our own journey, one chapter at a time.
// The road draws itself from place to place; each place keeps its reading and its station characters.
// The map is Natural Earth's coastline and rivers, bundled in the page: no tiles, no internet.
"use strict";
(function () {
  const D = window.RICCI_DATA, M = window.RICCI_MAP, ST = D.stations, CH = M.chapters;
  const S = window.RicciStory = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const PL = Object.fromEntries(D.places.map(p => [p.id, p]));
  // the Reception Hall is a room in Nanchang, so it shares that city's stop on the map
  const ORDER = CH.flatMap(c => c.places).filter(id => id !== "hall");
  const chapterOf = id => CH.findIndex(c => c.places.includes(id));
  const ICON = {sea: "⛵", river: "🛶", land: "🚶"};
  const LABEL = {tongzhou: "top", shenzhen: "top", bridge: "right"}; // close neighbours: keep their names apart
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let map = null, road = null, stops = null, walker = null, frame = 0, moving = 0, at = null, whole = false, meaning = true;

  // sea legs bend; roads and rivers go from point to point
  function curve(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let k = 0; k < 8; k++) {
        const t = k / 8, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(x => .5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t2 + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t3)));
      }
    }
    return out.concat([p[p.length - 1]]);
  }
  const LEGS = ORDER.slice(1).map((id, i) => {
    const g = M.legs[id], ll = x => [PL[x].lat, PL[x].lon], pts = [ll(ORDER[i]), ...g.via, ll(id)];
    return {to: id, mode: g.mode, ch: chapterOf(id), pts: g.mode === "sea" ? curve(pts) : pts};
  });
  const lineStyle = (leg, past) => ({color: past ? "#f0bd52" : "#d9c9a0", weight: past ? 4 : 2, opacity: past ? .95 : .35,
    dashArray: past ? (leg.mode === "sea" ? "1 9" : null) : "2 8", lineCap: "round", interactive: false});

  function stop() { cancelAnimationFrame(frame); clearTimeout(moving); if (walker) { walker.remove(); walker = null; } }

  function drawStops(ctx) {
    stops.clearLayers();
    const lit = ctx.prog().lit;
    ORDER.forEach(id => {
      const c = chapterOf(id), here = c === at && !whole, p = PL[id];
      const mine = ST.filter(s => s.place === id || (id === "nanchang" && s.place === "hall")), n = mine.filter(s => lit[s.n]).length;
      const m = L.circleMarker([p.lat, p.lon], {radius: here ? 9 : 6, color: here ? "#ff6a5a" : "#f0bd52", weight: here ? 4 : 2, opacity: c <= at || whole ? 1 : .5,
        fillColor: n === mine.length ? "#f0bd52" : n ? "#a2742a" : "#2b1d16", fillOpacity: 1, className: "stop"});
      m.bindTooltip(`<b>${esc(p.zh)}</b> <span>${esc(p.en)}</span>`, {permanent: here, direction: LABEL[id] || "auto", className: "maplabel"});
      m.on("click", () => open(ctx, c));
      stops.addLayer(m);
    });
  }

  // the road behind us is gold, the road ahead is a faint dotted line
  function drawRoad(before) {
    road.clearLayers();
    LEGS.forEach(leg => road.addLayer(L.polyline(leg.pts, lineStyle(leg, whole || leg.ch < before))));
  }

  function frameFor(c) {
    const legs = LEGS.filter(g => g.ch === c), pts = CH[c].places.map(id => [PL[id].lat, PL[id].lon]);
    return L.latLngBounds(pts.concat(...legs.map(g => g.pts)));
  }

  function travel(c) { // draw this chapter's legs one after another, with a small traveller in front
    const legs = LEGS.filter(g => g.ch === c);
    let k = 0;
    const next = () => {
      if (k >= legs.length) { stop(); return; }
      const leg = legs[k++], line = L.polyline([], lineStyle(leg, true)).addTo(road);
      const px = leg.pts.map(p => map.latLngToLayerPoint(p)), len = [0];
      for (let i = 1; i < px.length; i++) len.push(len[i - 1] + px[i].distanceTo(px[i - 1]));
      const total = len[len.length - 1], time = Math.min(4200, 900 + total * 5);
      if (walker) walker.remove();
      walker = L.marker(leg.pts[0], {icon: L.divIcon({className: "walker", html: ICON[leg.mode], iconSize: [30, 30]}), interactive: false, keyboard: false}).addTo(map);
      let t0 = null;
      const tick = now => {
        if (t0 === null) t0 = now;
        const go = Math.min(1, (now - t0) / time) * total;
        let i = 1; while (i < len.length - 1 && len[i] < go) i++;
        const f = len[i] > len[i - 1] ? (go - len[i - 1]) / (len[i] - len[i - 1]) : 1, a = leg.pts[i - 1], b = leg.pts[i];
        const here = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        line.setLatLngs(leg.pts.slice(0, i).concat([here])); walker.setLatLng(here);
        if (go < total) frame = requestAnimationFrame(tick); else next();
      };
      frame = requestAnimationFrame(tick);
    };
    next();
  }

  function show(ctx, animate) {
    stop();
    const walk = animate && !whole && !calm();
    drawRoad(walk ? at : at + 1);
    drawStops(ctx);
    const b = whole ? L.latLngBounds([].concat(...LEGS.map(g => g.pts))) : frameFor(at);
    const opt = {paddingTopLeft: [46, 64], paddingBottomRight: [46, 46], maxZoom: 7};
    if (!walk) { map.fitBounds(b, {...opt, animate: false}); return; }
    map.flyToBounds(b, {...opt, duration: 1.2});
    moving = setTimeout(() => travel(at), 1300);
  }

  function open(ctx, c) {
    const forward = !whole && c === at + 1;
    at = c; whole = false; ctx.storyAt(CH[c].id);
    panel(ctx); show(ctx, forward);
    const box = document.getElementById("storypanel"); // a new chapter starts at its first line
    if (box.getBoundingClientRect().top < parseFloat(getComputedStyle(box).scrollMarginTop)) box.scrollIntoView();
  }
  S.step = (ctx, d) => { const c = at + d; if (c >= 0 && c < CH.length) open(ctx, c); };
  S.toPlace = id => { at = chapterOf(id); whole = false; };

  function stopCard(id, ctx) {
    const p = PL[id], r = D.readings.find(x => x.place === id), lit = ctx.prog().lit;
    const chips = ST.map((s, i) => s.place !== id ? "" : `<button class="chip${lit[s.n] ? " lit" : ""}" data-i="${i}" title="Station ${s.n}: ${esc(s.gloss)}">${s.char}</button>`).join("");
    return `<div class="stopcard"><h4>${esc(p.zh)} ${esc(p.en)}</h4>
      <div class="storyline">${esc(r.zh)} <button class="hearline" data-t="${esc(r.zh)}" title="Hear this line" aria-label="Hear this line">🔊</button></div>
      ${meaning ? `<div class="storypy">${ctx.toned(r.py)}</div><div class="hint">${esc(r.en)}</div>` : ""}
      <div class="chips">${chips}</div></div>`;
  }

  function panel(ctx) {
    const c = CH[at], part = M.parts.find(p => p.id === c.part), box = document.getElementById("storypanel");
    box.innerHTML = `<div class="hint">${esc(part.zh)} · ${esc(part.en)}</div>
      <h2><span class="chno">${at + 1}</span>${esc(c.title)}</h2>
      <div class="hint">${esc(c.years)}</div>
      <p class="tale">${esc(c.text)}</p>
      <div class="controls storynav"><button id="stPrev" ${at ? "" : "disabled"}>◀ Back</button>
        <button id="stNext" class="on">${at < CH.length - 1 ? "Travel on ▶" : "↺ Begin again"}</button>
        <button id="stMean" class="${meaning ? "on" : ""}" title="Show or hide the pinyin and meaning">拼 意</button></div>
      <div class="section"><h4>ALONG THE WAY · tap a character to visit its station</h4>${c.places.map(id => stopCard(id, ctx)).join("")}</div>
      <div class="note">${c.note ? "📜 " + esc(c.note) + "<br>" : ""}Source: ${esc(c.source)}</div>`;
    const q = id => document.getElementById(id);
    q("stPrev").onclick = () => S.step(ctx, -1);
    q("stNext").onclick = () => open(ctx, (at + 1) % CH.length);
    q("stMean").onclick = () => { meaning = !meaning; panel(ctx); };
    box.querySelectorAll(".hearline").forEach(b => b.onclick = () => ctx.say(b.dataset.t));
    box.querySelectorAll(".chip").forEach(b => b.onclick = () => ctx.go(+b.dataset.i));
    document.querySelectorAll("#chapters button").forEach((b, i) => { b.classList.toggle("on", i === at); b.setAttribute("aria-current", i === at ? "step" : "false"); });
  }

  S.leave = () => { stop(); if (map) { map.remove(); map = null; } };

  S.draw = function (el, ctx) {
    S.leave();
    if (at === null) at = Math.max(0, CH.findIndex(c => c.id === ctx.prog().story));
    whole = false;
    el.innerHTML = `<div class="speakhead"><b>🗺 利瑪竇之路 Our road to Beijing</b> <span class="hint">Travel the road one chapter at a time.</span></div>
      <div class="storygrid"><div class="mapside"><div id="storymap" role="region" aria-label="Map of the road"></div><button id="stWhole">🌏 Whole road</button></div>
      <div><nav id="chapters" aria-label="Chapters">${CH.map((c, i) => `<button title="${esc(c.title)}" aria-label="Chapter ${i + 1}: ${esc(c.title)}">${i + 1}</button>`).join("")}</nav>
      <div id="storypanel"></div></div></div>`;
    map = L.map("storymap", {keyboard: false, scrollWheelZoom: false, minZoom: 1, maxZoom: 8, zoomSnap: .25, maxBounds: [[-55, -60], [78, 170]], attributionControl: false});
    map.setView([30, 60], 2);
    const flat = {stroke: true, color: "#c9b184", weight: 1, fillColor: "#5d4a37", fillOpacity: 1, interactive: false};
    L.polygon(M.land, flat).addTo(map);
    L.polyline(M.rivers, {color: "#5f8fa3", weight: 1.5, opacity: .8, interactive: false}).addTo(map);
    L.polygon(M.lakes.map(r => [r]), {...flat, stroke: false, fillColor: "#5f8fa3"}).addTo(map);
    L.control.attribution({prefix: false}).addAttribution("Coast and rivers of today: Natural Earth. Road: our sketch.").addTo(map);
    road = L.layerGroup().addTo(map); stops = L.layerGroup().addTo(map);
    document.getElementById("stWhole").onclick = () => { whole = true; show(ctx, false); };
    document.querySelectorAll("#chapters button").forEach((b, i) => b.onclick = () => open(ctx, i));
    panel(ctx); show(ctx, false);
  };
})();
