const $ = (id) => document.getElementById(id);
const txt = (x, y, label, anchor = "start", style = "") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="${style}">${label}</text>`;
const cases = [
  [
    "The tenant still owes the rent.",
    "Suppose the AI company sells half as much computing time as it expected. I’ve leased it the building for a fixed rent. I get the same check next month, even if half the servers sit idle.",
    "For now the AI company earns less. I start to worry if it runs short of cash, or if I have to find another tenant when the lease expires.",
    "Less business",
    "Rent paid",
    "Loan paid",
    "The financing stays in place.",
  ],
  [
    "How long can I keep paying the bank?",
    "My tenant owes me $5 million a month. I owe the bank $3 million in interest. If the rent stops, I can use the $12 million I’ve set aside to pay interest for four months.",
    "That buys me time to find a tenant. In month five I’d have to put in more money or ask the bank to wait. Even then, the bank might eventually collect in full.",
    "Rent stops",
    "No rent",
    "Reserves pay",
    "Four months of interest from $12 million in cash.",
  ],
  [
    "If I sell now, I lose my $400 million.",
    "The building is now worth $500 million. I still owe the bank $600 million. If I sell it at that price today and the bank can only collect from the sale, it comes up $100 million short.",
    "A lower appraisal alone doesn’t force a sale. If my tenant keeps paying me, I may be able to keep paying the bank.",
    "Rent paid",
    "Value halved",
    "Sale at $500m",
    "A sale at half price, ignoring fees and any other assets.",
  ],
  [
    "I can pay the interest and still run out of money.",
    "The loan comes due on Friday. I’ve made every interest payment, but now I owe the full $600 million. I expected to borrow that amount again. Nobody will lend it to me.",
    "If the bank won’t extend the loan, I’ll have to raise cash or sell. What the bank loses depends on what I can get for the building and how much else it can collect.",
    "Rent paid",
    "Loan due",
    "No new loan",
    "The full balance comes due, even with the rent paid.",
  ],
];
function diagram(i) {
  const c = cases[i],
    accent = "var(--accent)",
    ink = "var(--ink)";
  let svg = `<svg viewBox="0 0 520 194" role="img" aria-label="Tenant: ${c[3]}. Owner: ${c[4]}. Bank: ${c[5]}."><defs><marker id="arrow" markerWidth="6" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L6 3.5L0 7Z" fill="context-stroke"/></marker></defs>`;
  const building = `<g fill="var(--paper)" stroke="currentColor" stroke-width="1.5"><path d="M22 115V66L54 52L76 63V115Z"/><path d="M54 52V115M22 74L54 60L76 71M17 115H82"/>${Array.from({ length: 5 }, (_, k) => `<path d="M27 ${80 + k * 7}l22 -9m10 1l12 6"/>`).join("")}</g>`;
  const bank = `<g transform="translate(421,49)" stroke="currentColor" fill="var(--paper)" stroke-width="1.6"><path d="M10 24L49 3L88 24ZM15 28H83M11 62H87V66H11Z"/>${[20, 37, 54, 71].map((x) => `<rect x="${x}" y="31" width="7" height="28"/>`).join("")}<circle cx="49" cy="17" r="3"/></g>`;
  svg += `<g color="${i === 0 || i === 1 ? accent : ink}">${building}</g><g color="${i === 3 ? accent : ink}">${bank}</g><g transform="translate(188,53) scale(.29)" color="${i === 2 ? accent : ink}">${$("art").content.firstElementChild.innerHTML}</g>`;
  [0, 1].forEach((k) => {
    let a = k ? 332 : 87,
      b = k ? 431 : 189,
      stop = i === 1 && !k,
      color = (k ? i > 0 : stop) ? accent : ink;
    svg += `<path d="M${a} 94H${b}" stroke="${color}" stroke-width="2" ${stop ? 'stroke-dasharray="5 4"' : 'marker-end="url(#arrow)"'}/>`;
    if (stop) svg += `<path d="M131 86l14 16m0 -16l-14 16" stroke="${accent}" stroke-width="3"/>`;
    svg += txt(
      (a + b) / 2,
      79,
      k ? (i === 2 ? "$500m" : i === 3 ? "$600m due" : "$3m/mo") : stop ? "$0" : "$5m/mo",
      "middle",
      "font-weight:600;fill:" + color + ";font-size:16px",
    );
  });
  [51, 260, 469].forEach((x, k) => {
    svg +=
      txt(
        x,
        150,
        ["AI tenant", "Owner", "Bank"][k],
        "middle",
        "font-weight:700;font-size:19px;fill:var(--ink)",
      ) +
      txt(
        x,
        176,
        c[k + 3],
        "middle",
        "font-size:16px;fill:" + ([0, 0, 1, 2][i] === k ? accent : "var(--muted)"),
      );
  });
  return svg + "</svg>";
}
function selectCase(i) {
  const c = cases[i];
  links.forEach((link, k) => link.setAttribute("aria-current", k === i ? "true" : "false"));
  let bars = [
    [
      [40, "My $400m"],
      [60, "Bank loan $600m"],
    ],
    [
      [25, "Month 1"],
      [25, "Month 2"],
      [25, "Month 3"],
      [25, "Month 4"],
    ],
    [
      [80, "Owner loses $400m"],
      [20, "$100m"],
    ],
    [[100, "$600m to repay on Friday"]],
  ][i];
  $("result").innerHTML =
    `<figure class="scene">${diagram(i)}<figcaption>${i === 2 ? "If the building is sold, the bank receives the proceeds." : i === 3 ? "The bank is owed the full loan balance at maturity." : "Monthly payments under the lease and loan."}</figcaption></figure><div class="response"><h2>${c[0]}</h2><p>${c[1]}</p><div class="alloc ${i === 2 ? "loss" : ""}">${bars.map(([pct, label], j) => `<span style="width:${pct}%;${i === 1 ? "background:var(--ink);border-right:2px solid var(--paper)" : ""}">${label}</span>`).join("")}</div><small>${i === 2 ? "Of the $500m loss, the bank takes the last $100m." : c[6]}</small><p style="margin-top:16px">${c[2]}</p></div>`;
}

const links = Array.from(document.querySelectorAll(".study .qa"));
function showScenario() {
  const idx = links.findIndex((link) => link.hash === location.hash);
  selectCase(Math.max(idx, 0));
  if (idx >= 0 && innerWidth <= 760) $("result").scrollIntoView({ block: "nearest" });
}
addEventListener("hashchange", showScenario);
showScenario();
