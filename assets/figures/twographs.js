/* fig-adapt and fig-hist: the two ENZYMES graphs under the triangle floor, 200 samples of each.
   Both figures put the running graph (PIFM misses the floor) on the left and the second graph
   (PIFM already meets it) on the right; on a phone the two are stacked.
   - fig-adapt: per graph, two charts over the 32 steps that share the step axis: the triangles in the
     predicted endpoint (PIFM dashed green, CPD-PIFM violet with a 10-90% band, the floor as an ink dash),
     and the multiplier (violet, same band). The multiplier axis is the same for both graphs.
   - fig-hist: per graph, the histogram of the triangle count of the 200 reconstructions, PIFM against
     CPD-PIFM, the floor as an ink dash, the two means as markers on the axis.
   Data: window.PIFM_DATA.graphs.{running, second} (quantiles per step, tri_pifm, tri_cpd), floor. */
(function () {
  'use strict';
  var P = window.PIFM, FLOW = P.color.flow, CPD = P.color.cpd, INK = P.color.ink;
  var TITLES = {
    running: ['The running graph: PIFM misses the floor', 'Running graph: PIFM misses the floor'],
    second: ['A second graph: PIFM already meets the floor', 'Second graph: PIFM meets the floor']
  };
  function steps(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function path(xs, ys, x, y) { return xs.map(function (v, i) { return (i ? 'L' : 'M') + x(v).toFixed(1) + ' ' + y(ys[i]).toFixed(1); }).join(''); }
  function band(svg, xs, lo, hi, x, y, color) {
    var back = xs.slice().reverse().map(function (v, i) { return 'L' + x(v).toFixed(1) + ' ' + y(lo[xs.length - 1 - i]).toFixed(1); }).join('');
    P.svg('path', { d: path(xs, hi, x, y) + back + 'Z', 'class': 'plot-band', fill: color }, svg);
  }
  function stepChart(svg, box, o) {
    var n = o.series[0].med.length, xs = steps(n);
    var x = P.scale([0, n - 1], [box.x, box.x + box.w]), y = P.scale(o.domain, [box.y + box.h, box.y]);
    P.axis(svg, { scale: y, orient: 'left', at: box.x - 6, ticks: o.yticks, format: o.yformat, grid: box.w + 6 });
    P.axis(svg, { scale: x, orient: 'bottom', at: box.y + box.h + 4, ticks: o.narrow ? [0, 16, n - 1] : [0, 8, 16, 24, n - 1], title: o.xtitle ? 'Step k' : null, titleGap: 32 });
    P.text(svg, o.title, box.x - 6, box.y - 10, { small: true, cls: 'pf-text-sm plot-title' });
    if (o.floor != null) {
      P.svg('line', { x1: box.x, x2: box.x + box.w, y1: y(o.floor), y2: y(o.floor), 'class': 'plot-floor' }, svg);
      P.text(svg, 'floor', box.x + box.w, y(o.floor) - 5, { anchor: 'end', small: true });
    }
    o.series.forEach(function (s) {
      if (s.lo) band(svg, xs, s.lo, s.hi, x, y, s.color);
      P.svg('path', { d: path(xs, s.med, x, y), 'class': 'plot-line', stroke: s.color, 'stroke-dasharray': s.dash || null }, svg);
    });
  }
  function layout(fig, blockH) {
    var nar = fig.narrow, cols = nar ? 1 : 2, ml = 44, gap = nar ? 0 : 40;
    var pw = (fig.width - ml * cols - gap * (cols - 1)) / cols - 12;
    return { nar: nar, pw: pw, height: nar ? blockH * 2 : blockH, at: function (c) { return { x: nar ? ml : ml + c * (pw + 12 + gap + ml), y: nar ? c * blockH : 0 }; } };
  }

  P.register('fig-adapt', {
    draw: function (fig) {
      if (fig.width < 120) return;
      var d = fig.data, h1 = 150, h2 = 96, top = 44, vgap = 50, L = layout(fig, top + h1 + vgap + h2 + 48);
      var etaMax = Math.max.apply(null, d.graphs.running.eta.hi) * 1.12;
      var svg = P.newSvg(fig.stage, fig.width, L.height, 'Along the 32 steps, for the two graphs: the triangles in the predicted endpoint under PIFM and CPD-PIFM against the floor of 10, and the multiplier. On the running graph the multiplier rises to 0.017 and returns to zero by step 8; on the second graph it stays near zero.');
      ['running', 'second'].forEach(function (key, c) {
        var g = d.graphs[key], o = L.at(c);
        P.text(svg, TITLES[key][L.nar ? 1 : 0], o.x - 6, o.y + 12, { bold: true });
        stepChart(svg, { x: o.x, y: o.y + top, w: L.pw, h: h1 }, { domain: [0, 36], yticks: [0, 10, 20, 30], floor: d.floor, narrow: L.nar,
          title: 'Triangles in the predicted endpoint',
          series: [{ med: g.pred0.med, color: FLOW, dash: '5 4' }, { med: g.pred.med, lo: g.pred.lo, hi: g.pred.hi, color: CPD }] });
        stepChart(svg, { x: o.x, y: o.y + top + h1 + vgap, w: L.pw, h: h2 }, { domain: [0, etaMax], yticks: [0, 0.01, 0.02], narrow: L.nar, xtitle: true,
          yformat: function (v) { return v === 0 ? '0' : v.toFixed(2); }, title: 'Multiplier',
          series: [{ med: g.eta.med, lo: g.eta.lo, hi: g.eta.hi, color: CPD }] });
      });
      P.legend(fig, [{ label: 'PIFM', kind: 'dash', color: FLOW }, { label: 'CPD-PIFM', kind: 'line', color: CPD }, { label: 'triangle floor', kind: 'dash', color: INK }]);
    }
  });

  function hist(svg, box, g, floor, nar) {
    var a = g.tri_pifm, b = g.tri_cpd, all = a.concat(b);
    var lo = Math.min(Math.min.apply(null, all), floor) - 1, hi = Math.max.apply(null, all) + 1, t, top = 0;
    function counts(v) { var c = {}; v.forEach(function (k) { c[k] = (c[k] || 0) + 1; }); return c; }
    var ca = counts(a), cb = counts(b);
    for (t = lo; t <= hi; t++) top = Math.max(top, ca[t] || 0, cb[t] || 0);
    var x = P.scale([lo - 0.5, hi + 0.5], [box.x, box.x + box.w]), y = P.scale([0, top * 1.08], [box.y + box.h, box.y]);
    var bw = Math.max(1.5, (x(1) - x(0)) - 1);
    P.axis(svg, { scale: y, orient: 'left', at: box.x - 6, ticks: 3, grid: box.w + 6 });
    P.axis(svg, { scale: x, orient: 'bottom', at: box.y + box.h + 4, ticks: P.ticks(lo, hi, nar ? 4 : 6).filter(function (v) { return v === Math.round(v); }), title: 'Triangles in the reconstruction', titleGap: 32 });
    P.text(svg, 'Samples (of 200)', box.x - 6, box.y - 10, { small: true, cls: 'pf-text-sm plot-title' });
    function bar(c, color, name) {
      var r = P.svg('rect', { x: x(t) - bw / 2, y: y(c), width: bw, height: y(0) - y(c), fill: color, 'class': 'plot-bar' }, svg);
      P.svg('title', { text: name + ': ' + c + ' of 200 samples with ' + t + ' triangles' }, r);
    }
    for (t = lo; t <= hi; t++) { if (ca[t]) bar(ca[t], FLOW, 'PIFM'); if (cb[t]) bar(cb[t], CPD, 'CPD-PIFM'); }
    var fx = x(floor - 0.5);
    P.svg('line', { x1: fx, x2: fx, y1: box.y, y2: box.y + box.h, 'class': 'plot-floor' }, svg);
    P.text(svg, 'floor', fx + 5, box.y + 10, { small: true });
    [[g.mean_pifm, FLOW], [g.mean_cpd, CPD]].forEach(function (m) {
      var mx = x(m[0]), my = box.y + box.h + 4;
      P.svg('path', { d: 'M' + mx.toFixed(1) + ' ' + (my - 9) + 'l5 9h-10z', fill: m[1], 'class': 'plot-mean' }, svg);
    });
  }
  P.register('fig-hist', {
    draw: function (fig) {
      if (fig.width < 120) return;
      var d = fig.data, h = 150, top = 44, L = layout(fig, top + h + 50);
      var svg = P.newSvg(fig.stage, fig.width, L.height, 'Triangle counts of 200 reconstructions of each graph. Running graph: PIFM centres on 7 triangles with 179 samples below the floor of 10, CPD-PIFM centres on 23 with none below. Second graph: both centre on 23, all above the floor.');
      ['running', 'second'].forEach(function (key, c) {
        var o = L.at(c);
        P.text(svg, TITLES[key][L.nar ? 1 : 0], o.x - 6, o.y + 12, { bold: true });
        hist(svg, { x: o.x, y: o.y + top, w: L.pw, h: h }, d.graphs[key], d.floor, L.nar);
      });
      P.legend(fig, [{ label: 'PIFM', kind: 'swatch', color: FLOW }, { label: 'CPD-PIFM', kind: 'swatch', color: CPD }, { label: 'triangle floor', kind: 'dash', color: INK }]);
    }
  });
})();
