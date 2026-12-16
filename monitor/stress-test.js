const $ = (id) => document.getElementById(id);
const txt = (x, y, label, anchor = "start", style = "") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="${style}">${label}</text>`;
const rule = (x, y, r, dash = false) =>
  `<path d="M${x} ${y}H${r}" stroke="var(--${dash ? "muted" : "line"})" ${dash ? 'stroke-dasharray="4 4"' : ""}/>`;

const M = makeModel(GRID);
function plot(results) {
  const W = Math.max(300, $("equity").clientWidth),
    H = W < 450 ? 215 : 285,
    L = 40,
    R = W - 36,
    top = 16,
    B = H - 32;
  const maxY = Math.max(120, ...results.flat().map((v) => v + 5));
  const y = (v) => B - (v * (B - top)) / maxY,
    x = (i) => L + ((R - L) * i) / 8;
  let g = "";
  for (const v of [0, 25, 50, 75, 100])
    g += rule(L, y(v), R, v === 100) + txt(L - 7, y(v) + 4, v, "end");
  for (const i of [0, 2, 4, 6, 8])
    g += txt(x(i), H - 6, i ? i * 3 + " mo." : "Start", i === 8 ? "end" : i === 0 ? "start" : "middle");
  const a = results[1].at(-1) < 100 ? "var(--decline)" : "var(--accent)";
  $("key").style.color = a;
  const strong = "fill:" + a + ";font-weight:700";
  results.forEach((series, k) => {
    let coords = series
      .map((v, i) => [x((i * 8) / (series.length - 1)), y(v)].map((n) => n.toFixed(2)).join(","))
      .join(" ");
    g += `<polyline points="${coords}" stroke="${k ? a : "var(--muted)"}" fill="none" stroke-width="${k ? 3 : 1.8}" ${k ? "" : 'stroke-dasharray="5 4"'}/>`;
  });
  let last = results[1].at(-1);
  g += txt(R + 5, y(last) + 4, Math.round(last), "start", strong);
  return `<svg role="img" aria-label="Model equity over two years, from 100 to ${last.toFixed(2)}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
const set = (v) => {
  $("loss").value = v;
  update();
};
$("seven").onclick = () => set(7);
$("eight").onclick = () => set(8);
$("reset").onclick = () => {
  $("months").value = 12;
  $("years").value = 5;
  $("pace").value = 1;
  set(7);
};
document.querySelectorAll("input,select").forEach((el) => (el.oninput = update));
update();
function update() {
  const loss = +$("loss").value,
    months = +$("months").value,
    years = +$("years").value;
  $("lossO").textContent = loss + "%";
  $("monthsO").textContent = months + " mo.";
  $("yearsO").textContent = years;
  $("assume").textContent =
    "Losses arrive over " +
    months +
    (months === 1 ? " month" : " months") +
    " after " +
    years +
    (years === 1 ? " year" : " years") +
    " of calm.";
  $("seven").setAttribute("aria-pressed", loss === 7);
  $("eight").setAttribute("aria-pressed", loss === 8);
  const o = { calm: years, rec: months / 12, gamma: +$("pace").value, loss: loss / 100 },
    s = M.simulate(o),
    compare = M.simulate({ ...o, loss: 0.07 });
  const series = (r) => [100, ...r.I.filter((_, i) => r.T[i] > 1e-9).map((v) => v * 100)];
  $("equity").innerHTML = plot([series(compare), series(s)]);
  $("key").textContent = "━  " + loss + "% loss";
  const end = (100 * s.I.at(-1)).toFixed(2),
    drop = (s.worst * 100).toFixed(1),
    crit = M.criticalLoss(o);
  $("explain").innerHTML =
    `<h2>After two years, $100 becomes $${end}.</h2><p>${s.worst < 0.0005 ? "Earnings cover the loss. Equity never falls below its starting value." : "The largest drop from a 12-month high is " + drop + "%."} ${crit === null ? "Even a 40% initial loss doesn’t produce a 30% decline under these assumptions." : "With these assumptions, it takes an initial loss of about " + (100 * crit).toFixed(1) + "% to produce a 30% decline."}</p>`;
}

new ResizeObserver(update).observe($("equity"));
