// « The Transformer black box »: one block on the residual stream. x sits on the stream; the
// attention heads branch off it and add their output back (⊕), then the FFN does the same.
// Each head is a full attention box (its own W_Q, W_K, W_V and row slice of W_O): the sum of
// their outputs is exactly the usual concat-then-W_O.
// Steps: the heads, one attention output row per step (causal: rows 0..i of x read, the later
// ones dimmed), the FFN, one output row per step (row i only). Both sub-blocks are drawn dimmed
// from the start; during the row steps only the rows and the ⊕ light up.
//
// Builds the figure inside every <div class="tb"> from:
//   data-tokens  the rows, "Paris ␣is …" (␣ = leading space)
//   data-heads   the number of heads, written on the last head box (4 boxes are drawn, ⋮ before the last)
// Its <div class="tb-caps"> holds the captions, one <p data-step="i"> per step (steps.caption).
// One SVG; every element carries its step ranges, "a,b" (a <= st < b, b omitted: to the end),
// several joined by ;
//   data-v  visible    data-h  highlighted (gold)    data-d  dimmed
// Styles: decoding.css. Uses steps.js (load it first).
(() => {
  const C = { x: '#4aa8ff', a: '#5a8ef7', y: '#6d86ff', gold: '#f5c451' };  // a, y: as on the decoding slide
  const K = 4;                                                             // head boxes drawn

  const rnd = (i, j) => { const x = Math.sin(i * 12.9898 + j * 78.233 + 1.7) * 43758.5453; return x - Math.floor(x); };
  const span = (a, b = '') => `${a},${b}`;
  const at = (o) => ['v', 'h', 'd'].filter((k) => o[k]).map((k) => ` data-${k}="${o[k]}"`).join('');
  const R = (x, y, w, h, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${a}/>`;
  const T = (x, y, s, a = '') => `<text x="${x}" y="${y}" ${a}>${s}</text>`;
  const G = (o, body) => `<g${at(o)}>${body}</g>`;

  // geometry
  const RH = 22, RG = 4, MW = 84;                                      // matrix rows: height, gap, width
  const BY = 292;                                                      // the stream
  const XX = 140, P1 = 560, AX = 600, P2 = 920, YX = 960;              // x, ⊕, attention output, ⊕, block output
  const HX = 410, HW = 128, HH = 36;                                   // head boxes (and the FFN box)
  const HY = (h) => 52 + h * 50 + (h === K - 1 ? 30 : 0);              // a gap for ⋮ before the last head
  const FX = 812, FY = (HY(0) + HY(K - 1)) / 2;                        // FFN: P2 - FX = FX - its branch start

  // open chevron arrowheads, grey and gold (decoding.css swaps them on highlight)
  const chevron = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11"
    markerUnits="userSpaceOnUse" orient="auto"><path d="M2,1.5 L8,5 L2,8.5" fill="none" stroke="${col}" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"/></marker>`;

  function figure(toks, heads) {
    const n = toks.length, MH = n * RH + (n - 1) * RG, MY = BY - MH / 2, rowY = (r) => MY + r * (RH + RG);
    // timeline
    let s0 = 0;
    const next = () => ++s0;
    const ATT = next(), ROW = toks.map(next), FFN = next(), FROW = toks.map(next), FINAL = s0;

    // one row of numbers: a base colour under dark stripes of fixed pseudo-random strength
    const row = (x, r, col, seed, o) => {
      let s = R(x, rowY(r), MW, RH, `fill="${col}" rx="2"`);
      for (let c = 0; c < MW / 12; c++) s += R(x + c * 12, rowY(r), 12, RH, `fill="#0f1829" fill-opacity="${(0.65 * rnd(seed * 10 + r, c)).toFixed(2)}"`);
      return G(o, s + R(x - 1, rowY(r) - 1, MW + 2, RH + 2, 'class="ol" rx="3"'));
    };
    const box = (cx, cy, label, o) => G(o, R(cx - HW / 2, cy - HH / 2, HW, HH, 'class="blk" rx="18"')
      + T(cx, cy + 1, label, 'class="blkl" text-anchor="middle" dominant-baseline="central"'));
    const plus = (cx, o) => G(o, `<circle cx="${cx}" cy="${BY}" r="15" class="plus"/>`
      + `<path d="M${cx - 7},${BY} H${cx + 7} M${cx},${BY - 7} V${BY + 7}" class="pluss"/>`);
    // a branch: up from the stream at x0 into the box centred on cx at height y, then down into the ⊕ at x1
    const branch = (x0, cx, x1, y, o) => G(o,
      `<path class="wire" d="M${x0},${BY} C${x0},${y} ${x0},${y} ${x0 + 40},${y} H${cx - HW / 2 - 2}"/>`
      + `<path class="wire" d="M${cx + HW / 2},${y} H${x1 - 40} C${x1},${y} ${x1},${y} ${x1},${BY - 17}"/>`);
    const dimUntil = (st) => ({ d: span(0, st) });

    let s = `<defs>${chevron('tb-ar', '#6a7a98')}${chevron('tb-arh', C.gold)}</defs>`;
    // the stream: one line under everything, an open arrowhead at the end
    s += `<path d="M${XX + MW},${BY} H1104" class="stream"/><path d="M1092,${BY - 11} L1104,${BY} L1092,${BY + 11}" class="stream"/>`;
    s += T((XX + MW + P1) / 2 + 30, BY + 28, 'residual stream', 'class="streaml" text-anchor="middle"');
    // x: rows 0..r read while the attention computes output row r, the later rows dimmed
    const readBy = (r) => ROW.filter((_, k) => k >= r).map((st) => span(st, st + 1)).join(';');
    const futureAt = (r) => ROW.filter((_, k) => k < r).map((st) => span(st, st + 1)).join(';');
    s += toks.map((t, r) => G({ h: readBy(r), d: futureAt(r) }, T(XX - 14, rowY(r) + 16, t, 'class="tok" text-anchor="end"'))).join('');
    s += toks.map((_, r) => row(XX, r, C.x, 1, { h: readBy(r), d: futureAt(r) })).join('');
    s += T(XX + MW / 2, MY - 10, 'd', 'class="dim" text-anchor="middle"') + T(24, BY + 7, 'n', 'class="dim"');
    // attention: the heads in parallel, highlighted when introduced; the ⊕ through every row step
    const intro = span(ATT, ATT + 1);
    s += G(dimUntil(ATT), T(HX - HW / 2, HY(0) - 30, 'Attention', 'class="grp"')
      + Array.from({ length: K }, (_, h) => branch(XX + MW + 36, HX, P1, HY(h), { h: intro })
        + box(HX, HY(h), `head ${h < K - 1 ? h + 1 : heads}`, { h: intro })).join('')
      + T(HX, (HY(K - 2) + HY(K - 1)) / 2 + 9, '⋮', 'class="more" text-anchor="middle"'));
    s += plus(P1, { ...dimUntil(ATT), h: span(ATT, ROW[n - 1] + 1) });
    // empty slots, where the output rows land
    s += [AX, YX].map((x) => toks.map((_, r) => R(x, rowY(r), MW, RH, 'class="slot" rx="2"')).join('')).join('');
    s += toks.map((_, r) => row(AX, r, C.a, 2, { v: span(ROW[r]), h: `${span(ROW[r], ROW[r] + 1)};${span(FROW[r], FROW[r] + 1)}` })).join('');
    // FFN: one row at a time
    s += G(dimUntil(FFN), branch(2 * FX - P2, FX, P2, FY, { h: span(FFN, FFN + 1) }) + box(FX, FY, 'FFN', { h: span(FFN, FFN + 1) }));
    s += plus(P2, { ...dimUntil(FFN), h: span(FFN, FINAL + 1) });
    s += toks.map((_, r) => row(YX, r, C.y, 3, { v: span(FROW[r]), h: span(FROW[r], FROW[r] + 1) })).join('');
    return { svg: s, FINAL };
  }

  const ranges = (s) => s.split(';').filter(Boolean).map((r) => { const [a, b] = r.split(','); return [+a, b === '' || b === undefined ? Infinity : +b]; });
  const inR = (rs, st) => rs.some(([a, b]) => a <= st && st < b);
  document.querySelectorAll('div.tb').forEach((root) => {
    const toks = root.dataset.tokens.trim().split(/\s+/);
    const { svg, FINAL } = figure(toks, root.dataset.heads || 'H');
    root.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1136 380" width="1136" height="380">${svg}</svg>`);
    const caps = root.querySelector('.tb-caps');
    if (steps.count(caps) !== FINAL + 1) console.warn(`transformer.js: ${steps.count(caps)} captions for ${FINAL + 1} steps`);
    const els = [...root.querySelectorAll('[data-v], [data-h], [data-d]')];
    steps(root, FINAL, (st) => {
      if (st === null) st = FINAL + 1;                  // PDF: past the final step
      steps.caption(caps, Math.min(st, FINAL));
      for (const e of els) {
        if (e.dataset.v) e.classList.toggle('is-off', !inR(ranges(e.dataset.v), st));
        if (e.dataset.h) e.classList.toggle('is-hl', inR(ranges(e.dataset.h), st));
        if (e.dataset.d) e.classList.toggle('is-dim', inR(ranges(e.dataset.d), st));
      }
    });
  });
})();
