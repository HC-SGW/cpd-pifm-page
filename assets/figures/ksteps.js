/* fig-ksteps: feasibility against the number of Euler steps K, on PROTEINS with an edge floor and a
   degree cap that compete. Two lines over K = 2 ... 64 (log scale): PIFM (dashed green) and CPD-PIFM
   (violet), each named at its right end with its last value; the K = 2 values are labelled too.
   Data: window.PIFM_DATA.ksteps = {K, pifm, cpd} in percent. */
(function () {
  'use strict';
  var P = window.PIFM;
  P.register('fig-ksteps', {
    draw: function (fig) {
      if (fig.width < 120) return;
      var W = fig.width, nar = fig.narrow, k = fig.data.ksteps, ml = 52, mr = nar ? 92 : 100, h = nar ? 200 : 240, top = 16;
      var svg = P.newSvg(fig.stage, W, top + h + 50, 'Feasibility against the number of steps K. PIFM levels off near 54%. CPD-PIFM rises from 62% at K = 2 to 85% at K = 64.');
      var x = P.scale([1, 6], [ml, W - mr]), y = P.scale([30, 100], [top + h, top]);
      function X(K) { return x(Math.log(K) / Math.LN2); }
      P.axis(svg, { scale: y, orient: 'left', at: ml - 6, ticks: [40, 60, 80, 100], format: function (v) { return v + '%'; }, grid: W - mr - ml + 6 });
      P.axis(svg, { scale: x, orient: 'bottom', at: top + h + 4, ticks: [1, 2, 3, 4, 5, 6], format: function (v) { return String(Math.pow(2, v)); }, title: 'Number of steps K', titleGap: 32 });
      [['pifm', P.color.flow, '5 4', 'PIFM'], ['cpd', P.color.cpd, null, 'CPD-PIFM']].forEach(function (s) {
        var v = k[s[0]], last = v[v.length - 1];
        P.svg('path', { d: k.K.map(function (K, i) { return (i ? 'L' : 'M') + X(K).toFixed(1) + ' ' + y(v[i]).toFixed(1); }).join(''), 'class': 'plot-line', stroke: s[1], 'stroke-dasharray': s[2] }, svg);
        k.K.forEach(function (K, i) {
          var c = P.svg('circle', { cx: X(K), cy: y(v[i]), r: 4, fill: s[1], 'class': 'plot-dot' }, svg);
          P.svg('title', { text: s[3] + ', K = ' + K + ': ' + v[i].toFixed(1) + '% feasible' }, c);
        });
        P.text(svg, s[3], X(64) + 10, y(last) - 2, { bold: true });
        P.text(svg, Math.round(last) + '%', X(64) + 10, y(last) + 13, { small: true });
      });
      P.text(svg, Math.round(k.cpd[0]) + '%', X(2), y(k.cpd[0]) - 10, { anchor: 'middle', small: true });
      P.text(svg, Math.round(k.pifm[0]) + '%', X(2), y(k.pifm[0]) + 18, { anchor: 'middle', small: true });
    }
  });
})();
