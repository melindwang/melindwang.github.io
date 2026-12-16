// Use the published rows for both views. Keep the table available without JS.
const table = document.querySelector("#comparison");
const chart = document.querySelector("#bankChart");
const toggle = document.querySelector("#compare");
const records = Array.from(table.tBodies[0].rows, (row) => ({
  label: row.cells[0].textContent,
  date: Date.parse(row.querySelector("time").dateTime),
  gap: parseFloat(row.cells[1].dataset.gap),
}));
function draw() {
  const width = Math.max(280, chart.clientWidth),
    height = width < 450 ? 208 : 264;
  const bottom = height - 31,
    right = width - 10,
    left = 43;
  const latest = records.at(-1);
  const max = Math.max(30, ...records.map((d) => Math.ceil(d.gap / 10) * 10));
  const x = (d) =>
    left + ((right - left) * (d.date - records[0].date)) / (latest.date - records[0].date);
  const y = (d) => 12 + ((bottom - 12) * d) / max;
  const point = (d) => x(d) + "," + y(d.gap);
  const label = (x, y, t, anchor = "start", c = "") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${c}">${t}</text>`;
  const percent = (n) => (n ? "−" + n + "%" : "0%");
  let svg = "";
  for (let n = 0; n <= max; n += 10) {
    svg += `<path d="M${left} ${y(n)}H${right}" stroke="var(--line)" ${n === 30 ? 'stroke-dasharray="4 4"' : ""}/>`;
    svg += label(left - 6, y(n) + 4, percent(n), "end");
  }
  records.forEach((d, i) => {
    const previous = records[i - 1];
    if (i)
      svg += `<path d="M${point(previous)} L${point(d)}" fill="none" stroke="${previous.gap < d.gap ? "var(--decline)" : "var(--accent)"}" stroke-width="2.7"/>`;
  });
  const step = width < 420 ? Math.ceil((records.length - 1) / 3) : 2;
  records.forEach((d, i) => {
    const decline = i && d.gap > records[i - 1].gap;
    svg += `<circle cx="${x(d)}" cy="${y(d.gap)}" r="${d === latest ? 5 : 4}" fill="${decline ? "var(--decline)" : "var(--accent)"}" stroke="var(--paper)"><title>${d.label} · ${percent(d.gap)}</title></circle>`;
    if (i === 0 || d === latest || (i % step === 0 && right - x(d) > 71))
      svg += label(x(d), height - 6, d.label, i === 0 ? "start" : d === latest ? "end" : "middle");
  });
  const prior = records.at(-2);
  const below = (latest.gap >= prior.gap && y(latest.gap) < bottom - 25) || y(latest.gap) < 31;
  svg += label(right, y(latest.gap) + (below ? 21 : -13), percent(latest.gap), "end", "value");
  if (width >= 400 && records.length > 4) {
    const mid = records[Math.floor(records.length / 2)];
    svg += label(
      x(mid),
      y(mid.gap) + (y(mid.gap) < 36 ? 24 : -17),
      mid.label + "  " + percent(mid.gap),
      "middle",
      "mid",
    );
  }
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bank stocks, ${latest.label}: ${latest.gap}% below the 12-month high. Select Compare weeks for all values.">${svg}</svg>`;
}
if (records.length > 1 && records.every((r) => Number.isFinite(r.gap))) {
  const scale = Math.max(30, ...records.map((r) => r.gap));
  for (const cell of table.querySelectorAll("[data-gap]"))
    cell.style.setProperty("--gap", (100 * cell.dataset.gap) / scale + "%");
  toggle.hidden = false;
  toggle.onclick = () => {
    table.hidden = !table.hidden;
    chart.hidden = !table.hidden;
    toggle.textContent = table.hidden ? "Compare weeks" : "Chart";
    toggle.setAttribute("aria-expanded", String(!table.hidden));
  };
  toggle.click();
  draw();
  new ResizeObserver(() => {
    if (!chart.hidden) draw();
  }).observe(chart);
}
