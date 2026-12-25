const s = (n) => (n === "1" ? "" : "s");

export const EXTRA_PATTERNS = [
  [/^Moins de (\d+) abonnés$/, (_, n) => `Fewer than ${n} followers`],
  [/^Plus de (\d+) abonnés$/, (_, n) => `More than ${n} followers`],
  [/^(\d+) tags? supplémentaires?$/, (_, n) => `${n} more tag${s(n)}`],
  [
    /^(\d+) leads? refroidissent — relance-les avant de les perdre$/,
    (_, n) => `${n} lead${n === "1" ? " is" : "s are"} going cold — follow up before losing them`,
  ],
  [/^(\d+) relances? en retard$/, (_, n) => `${n} overdue follow-up${s(n)}`],
  [/^Leads contactés sur (\d+)$/, (_, n) => `Leads contacted\nout of ${n}`],
  [
    /^Relances effectuées \((\d+) dues aujourd'hui\)$/,
    (_, n) => `Follow-ups completed\n(${n} due today)`,
  ],
  [
    /^Coût Apify estimé : environ ([\d.]+) \$\.$/,
    (_, amount) => `Estimated Apify cost: about $${amount}.`,
  ],
  [/^Trouvé via (.+)$/, (_, url) => `Found via ${url}`],
  [/^Manager : (.+)$/, (_, name) => `Manager: ${name}`],
  [/^environ (\d+) min restantes$/, (_, n) => `about ${n} min remaining`],
  [
    /^Analyse…(?: (\d+) trouvé\(s\), (\d+) restants)?$/,
    (_, found, remaining) =>
      found ? `Analyzing… ${found} found, ${remaining} remaining` : "Analyzing…",
  ],
];
