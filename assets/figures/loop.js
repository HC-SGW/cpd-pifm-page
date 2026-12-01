/* fig-loop: one step of the sampler as a diagram.
   Top row, the PIFM step: current state -> velocity -> Euler step -> next state.
   Below, what CPD-PIFM adds: velocity -> predicted endpoint -> slack -> multipliers -> (guidance) -> Euler step.
   A segmented control highlights the boxes of one of the three added operations and names it in the readout. */
(function () {
  'use strict';
  var P = window.PIFM;
  var NOTES = {
    all: 'PIFM runs the top row. CPD-PIFM adds the loop below it.',
    predict: 'Predict the endpoint: extrapolate the velocity to t = 1 and put the observed pairs back.',
    update: 'Update the multipliers: each moves by the slack of its constraint on the predicted endpoint, and stays at or above zero. The new value acts from the next step.',
    steer: 'Take a guided step: the current multipliers weight the normalized slack gradients on the masked pairs, and the sum is added to the velocity.'
  };
  var ON = { all: [], predict: ['vel', 'end'], update: ['end', 'slack', 'eta'], steer: ['eta', 'step'] };
  P.register('fig-loop', {
    init: function (fig) {
      fig.state.sel = 'all';
      P.segmented(fig, { label: 'Highlight', value: 'all', options: [{ value: 'all', label: 'Whole step' }, { value: 'predict', label: '1 Predict' }, { value: 'update', label: '2 Update' }, { value: 'steer', label: '3 Guide' }],
        onChange: function (v) { fig.state.sel = v; fig.redraw(); } });
    },
    draw: function (fig) {
      if (fig.width < 120) return;
      var W = fig.width, nar = fig.narrow, sel = fig.state.sel, on = ON[sel];
      var bh = nar ? 40 : 46, y1 = 24, y2 = y1 + bh + (nar ? 70 : 78), H = y2 + bh + 6;
      var svg = P.newSvg(fig.stage, W, H, 'One step of the sampler. The PIFM step: current state, velocity, Euler step, next state. CPD-PIFM adds a loop from the velocity through the predicted endpoint, the slack and the multipliers back into the Euler step.');
      var defs = P.svg('defs', null, svg), ida = P.uid('arr'), idc = P.uid('arr');
      [[ida, 'var(--c-axis)'], [idc, P.color.cpd]].forEach(function (m) {
        var mk = P.svg('marker', { id: m[0], viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
        P.svg('path', { d: 'M0 0L8 4L0 8Z', fill: m[1] }, mk);
      });
      var cw = W / 5, bw = Math.min(128, cw - (nar ? 6 : 18));
      function cx(c) { return cw * (c + 0.5); }
      var B = {
        state: { c: 0, y: y1, t: nar ? ['state'] : ['current', 'state'] },
        vel: { c: 1, y: y1, t: ['velocity'] },
        step: { c: 3, y: y1, t: nar ? ['step'] : ['Euler', 'step'] },
        next: { c: 4, y: y1, t: nar ? ['next'] : ['next', 'state'] },
        end: { c: 1, y: y2, t: nar ? ['end-', 'point'] : ['predicted', 'endpoint'], cpd: 1 },
        slack: { c: 2, y: y2, t: ['slack'], cpd: 1 },
        eta: { c: 3, y: y2, t: nar ? ['multi-', 'pliers'] : ['multipliers'], cpd: 1 }
      };
      function arrow(a, b, cpd, label) {
        var s = B[a], e = B[b], x1, ya, x2, yb;
        if (s.y === e.y) { x1 = cx(s.c) + bw / 2; x2 = cx(e.c) - bw / 2 - 2; ya = yb = s.y + bh / 2; }
        else if (s.y < e.y) { x1 = x2 = cx(s.c); ya = s.y + bh; yb = e.y - 2; }
        else { x1 = x2 = cx(s.c); ya = s.y; yb = e.y + bh + 2; }
        var hot = on.indexOf(a) >= 0 && on.indexOf(b) >= 0;
        P.svg('line', { x1: x1, y1: ya, x2: x2, y2: yb, 'class': 'loop-arrow' + (cpd ? ' cpd' : '') + (hot ? ' on' : ''), 'marker-end': 'url(#' + (cpd ? idc : ida) + ')' }, svg);
        if (label && !nar) P.text(svg, label, x1 + 8, (ya + yb) / 2 + 4, { small: true });
      }
      arrow('state', 'vel'); arrow('vel', 'step'); arrow('step', 'next');
      arrow('vel', 'end', 1, 'extrapolate to t = 1'); arrow('end', 'slack', 1); arrow('slack', 'eta', 1); arrow('eta', 'step', 1, 'guidance');
      Object.keys(B).forEach(function (k) {
        var b = B[k], hot = on.indexOf(k) >= 0;
        P.svg('rect', { x: cx(b.c) - bw / 2, y: b.y, width: bw, height: bh, rx: 4, 'class': 'loop-box' + (b.cpd ? ' cpd' : '') + (hot ? ' on' : '') }, svg);
        b.t.forEach(function (ln, i) { P.text(svg, ln, cx(b.c), b.y + bh / 2 + (i - (b.t.length - 1) / 2) * 15 + 4.5, { anchor: 'middle', small: nar, bold: hot }); });
      });
      P.text(svg, 'PIFM step', cx(0) - bw / 2, y1 - 10, { small: true });
      P.text(svg, nar ? 'added' : 'added by CPD-PIFM', cx(0) - bw / 2, y2 + bh / 2 + 4, { small: true });
      P.el('p', { 'class': 'fig-readout' }, NOTES[sel], fig.stage);
    }
  });
})();
