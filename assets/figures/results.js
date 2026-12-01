/* tab-results: the paper's Table 1 as an HTML table, built once at load (not a registered figure).
   One row per setting, grouped by dataset. Three metrics, each as a pair "PIFM -> CPD-PIFM".
   The higher feasibility of each pair is bold on a faint tint of its method's colour, as in the paper,
   which marks feasibility only. Data: window.PIFM_DATA.table1. */
(function () {
  'use strict';
  var P = window.PIFM, host = document.querySelector('#tab-results .tbl-scroll'), rows = (window.PIFM_DATA || {}).table1;
  if (!host || !rows) return;
  function f3(v) { return v.toFixed(3).replace(/^0/, ''); }
  var t = P.el('table', null, null, host);
  P.el('caption', null, 'Each pair reads PIFM → CPD-PIFM', t);
  var hr = P.el('tr', null, null, P.el('thead', null, null, t));
  P.el('th', { scope: 'col' }, 'Constraint', hr);
  ['Feasible, %', 'AUC', 'Degree MMD'].forEach(function (h) { P.el('th', { scope: 'colgroup', colspan: 3, 'class': 'results-h' }, h, hr); });
  var body = P.el('tbody', null, null, t), last = null;
  function pair(tr, a, b, bold) {
    P.el('td', { 'class': 'results-l' + (bold && a > b ? ' results-win results-win-pifm' : '') }, a, tr);
    P.el('td', { 'class': 'results-a', 'aria-label': 'to' }, '→', tr);
    P.el('td', { 'class': 'results-r' + (bold && b > a ? ' results-win results-win-cpd' : '') }, b, tr);
  }
  rows.forEach(function (r) {
    if (r.ds !== last) { last = r.ds; P.el('th', { colspan: 10, scope: 'rowgroup' }, r.ds, P.el('tr', { 'class': 'results-grp' }, null, body)); }
    var tr = P.el('tr', null, null, body);
    P.el('th', { scope: 'row', 'class': 'results-c' }, r.c, tr);
    pair(tr, r.f0.toFixed(1), r.f1.toFixed(1), true);
    pair(tr, f3(r.auc0), f3(r.auc1), false);
    pair(tr, f3(r.mmd0), f3(r.mmd1), false);
  });
})();
