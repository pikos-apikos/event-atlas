import fs from "node:fs";

const [inputPath, outputPath] = process.argv.slice(2);

if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/extract-events.mjs <input.html> <output.ts>");
}

const decode = (value) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const cleanText = (value) =>
  decode(
    value
      .replace(/\[span_\d+\]\((?:start|end)_span\)/g, "")
      .replace(/<br\s*\/?\s*>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();

const source = fs
  .readFileSync(inputPath, "utf8")
  .replace(/\[span_\d+\]\((?:start|end)_span\)/g, "");

const monthNumber = {
  Ιανουαρίου: 1,
  Φεβρουαρίου: 2,
  Μαρτίου: 3,
  Απριλίου: 4,
  Μαΐου: 5,
  Ιουνίου: 6,
  Ιουλίου: 7,
  Αυγούστου: 8,
  Σεπτεμβρίου: 9,
  Οκτωβρίου: 10,
  Νοεμβρίου: 11,
  Δεκεμβρίου: 12,
};

const toIso = (year, month, day) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

function parseDate(value) {
  const monthName = Object.keys(monthNumber).find((name) => value.includes(name));
  const month = monthName ? monthNumber[monthName] : 7;
  const numbers = [...value.matchAll(/\b(\d{1,2})\b/g)]
    .map((match) => Number(match[1]))
    .filter((number) => number <= 31);

  let startDay = numbers[0];
  let endDay = numbers.length > 1 ? numbers[1] : startDay;

  if (/Τέλη/.test(value)) {
    startDay = 28;
    endDay = month === 8 ? 31 : 30;
  } else if (/Αρχές/.test(value) && !startDay) {
    startDay = 1;
    endDay = 7;
  }

  startDay ||= 1;
  endDay ||= startDay;

  return {
    start: toIso(2026, month, startDay),
    end: toIso(2026, month, endDay),
  };
}

const areaRules = [
  ["Αργοστόλι", /Αργοστόλ|Κέφαλος|Θαλασσόμυλ|Καμπάνας|Λιθόστρωτ|ΔΑΚ/iu],
  ["Ληξούρι & Παλική", /Ληξούρ|Παλικ|Μαντζαβιν|Μονοπολάτ|Κουνόπετρ|Καμιναράτ/iu],
  ["Σάμη & Πύλαρος", /Σάμη|Σάμης|Καραβόμυλ|Αγία Ευφημί|Διβαράτ|Πύλαρ|Παλιά Βλαχάτ/iu],
  ["Έρισος", /Φισκάρδ|Άσσο|Έρισ|Αντυπάτ/iu],
  ["Λειβαθώ", /Λειβαθ|Λουρδάτ|Σβορονάτ|Λακήθρ|Μεταξάτ|Περατάτ|Κεραμει|Μηνι|Κάστρο Αγίου Γεωργίου/iu],
  ["Ελειός–Πρόννοι", /Ελειό|Πρόνν|Πόρο|Σκάλα|Τζανάτ|Αννινάτ|Ασπρογέρακ/iu],
  ["Ομαλά & Αίνος", /Ομαλά|Αίνο|Βαλσαμάτ|Φραγκάτ|Τρωιαννάτ/iu],
];

const areaFor = (location) =>
  areaRules.find(([, pattern]) => pattern.test(location))?.[0] ?? "Άλλη περιοχή";

const rows = [...source.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
const events = [];

for (const row of rows) {
  const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((match) =>
    cleanText(match[1]),
  );

  if (cells.length !== 6) continue;
  const [title, description, dateLabel, time, location, category] = cells;
  if (!title || !dateLabel) continue;

  const { start, end } = parseDate(dateLabel);
  events.push({
    id: `event-${events.length + 1}`,
    title,
    description,
    dateLabel,
    start,
    end,
    time,
    location,
    area: areaFor(location),
    category,
  });
}

events.sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title, "el"));

const output = `export type EventItem = {
  id: string;
  title: string;
  description: string;
  dateLabel: string;
  start: string;
  end: string;
  time: string;
  location: string;
  area: string;
  category: string;
};

export const events: EventItem[] = ${JSON.stringify(events, null, 2)};
`;

fs.writeFileSync(outputPath, output);
console.log(`Extracted ${events.length} events to ${outputPath}`);
