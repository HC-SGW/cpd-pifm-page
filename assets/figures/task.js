/* fig-task: the running graph, as a node-link drawing and as its adjacency matrix.
   Two views (segmented control): the true graph, and what we observe.
   - True graph: observed edges in ink, masked true edges in red dashes; every triangle shaded.
     Matrix: observed pairs ink / empty, masked pairs strong red (edge) or pale red (non-edge).
   - What we observe: observed edges only, their triangles shaded; masked pairs hatched in the matrix.
   Data: window.PIFM_DATA.graphs.running (A, mask with 1 = observed, pos), floor. */
(function () {
  'use strict';
  var P = window.PIFM;
  function triangles(A, keep) {
    var n = A.length, out = [];
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (A[i][j] && keep(i, j))
      for (var k = j + 1; k < n; k++) if (A[i][k] && A[j][k] && keep(i, k) && keep(j, k)) out.push([i, j, k]);
    return out;
  }
  P.register('fig-task', {
    init: function (fig) {
      fig.state.view = 'true';
      P.segmented(fig, { label: 'Show', value: 'true', options: [{ value: 'true', label: 'True graph' }, { value: 'obs', label: 'What we observe' }],
        onChange: function (v) { fig.state.view = v; fig.redraw(); } });
    },
    draw: function (fig) {
      if (fig.width < 120) return;
      var g = fig.data.graphs.running, n = g.N, W = fig.width, nar = fig.narrow, obs = fig.state.view === 'obs';
      var gw = nar ? W : Math.min(420, Math.floor(W * 0.5)), gh = Math.round(gw * 0.78), mw = nar ? Math.min(W, 300) : Math.min(330, Math.floor(W * 0.4));
      var H = nar ? gh + mw + 64 : Math.max(gh, mw) + 26;
      var svg = P.newSvg(fig.stage, W, H, obs
        ? 'The running graph as observed: the observed edges form one triangle, and 34 of its 66 pairs are masked.'
        : 'The running graph: 12 nodes, 24 edges and 10 triangles; 13 of its edges are among the 34 masked pairs.');
      var pad = 16, gy = 22;
      function seen(i, j) { return !obs || g.mask[i][j] === 1; }
      function xy(i) { return [pad + g.pos[i][0] * (gw - 2 * pad), pad + g.pos[i][1] * (gh - 2 * pad)]; }
      var gg = P.svg('g', { transform: 'translate(0,' + gy + ')' }, svg);
      var tris = triangles(g.A, seen);
      tris.forEach(function (t) { P.svg('path', { d: 'M' + t.map(function (i) { return xy(i).join(' '); }).join('L') + 'Z', 'class': 'task-tri' }, gg); });
      var edges = [];
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (g.A[i][j] && seen(i, j)) edges.push({ i: i, j: j, cls: g.mask[i][j] ? 'observed' : 'masked-edge' });
      P.graph(gg, { pos: g.pos, width: gw, height: gh, pad: pad, edges: edges });
      P.text(svg, obs ? 'Observed edges' : 'The graph', 0, 13, { small: true, cls: 'pf-text-sm task-title' });
      var mx = nar ? 0 : W - mw, my = nar ? gy + gh + 38 : gy;
      P.text(svg, 'Adjacency matrix', mx, my - 9, { small: true, cls: 'pf-text-sm task-title' });
      var hatch = P.hatch(svg);
      P.matrix(svg, { n: n, size: mw, x: mx, y: my, cell: function (i, j) {
        var e = g.A[i][j] === 1, o = g.mask[i][j] === 1;
        if (o) return { fill: e ? P.color.ink : P.color.empty, title: 'Pair (' + i + ', ' + j + '): observed, ' + (e ? 'an edge' : 'not an edge') };
        if (obs) return { fill: hatch, title: 'Pair (' + i + ', ' + j + '): masked' };
        return { fill: e ? P.color.masked : P.color.maskedNon, title: 'Pair (' + i + ', ' + j + '): masked, ' + (e ? 'truly an edge' : 'truly not an edge') };
      } });
      var r = P.el('p', { 'class': 'fig-readout' }, null, fig.stage);
      if (obs) { r.appendChild(document.createTextNode('The observed edges form ')); P.el('strong', null, tris.length + ' triangle', r); r.appendChild(document.createTextNode('. We are told that the graph has at least ' + fig.data.floor + '.')); }
      else { r.appendChild(document.createTextNode('The graph has ')); P.el('strong', null, tris.length + ' triangles', r); r.appendChild(document.createTextNode(', which meets the floor of ' + fig.data.floor + '.')); }
      P.legend(fig, obs
        ? [{ label: 'observed edge', kind: 'line', color: P.color.ink }, { label: 'masked pair', kind: 'hatch' }, { label: 'triangle', kind: 'swatch', color: 'color-mix(in oklab, var(--c-ink) 16%, var(--bg))' }]
        : [{ label: 'observed edge', kind: 'line', color: P.color.ink }, { label: 'masked edge', kind: 'dash', color: P.color.masked },
           { label: 'masked pair, not an edge', kind: 'swatch', color: P.color.maskedNon }, { label: 'triangle', kind: 'swatch', color: 'color-mix(in oklab, var(--c-ink) 16%, var(--bg))' }]);
    }
  });
})();
