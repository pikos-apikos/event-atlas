"use client";

import { useMemo, useState } from "react";
import { events, type EventItem } from "../regions/greece/kefalonia/events";

type TimeMode = "upcoming" | "today" | "all";

const officialSources = [
  {
    label: "Δήμος Αργοστολίου",
    href: "https://argostoli.gov.gr/%CF%80%CF%81%CF%8C%CE%B3%CF%81%CE%B1%CE%BC%CE%BC%CE%B1-%CE%BA%CE%B1%CE%BB%CE%BF%CE%BA%CE%B1%CE%B9%CF%81%CE%B9%CE%BD%CF%8E%CE%BD-%CE%B5%CE%BA%CE%B4%CE%B7%CE%BB%CF%8E%CF%83%CE%B5%CF%89%CE%BD-%CE%B4-3/",
  },
  { label: "Δήμος Ληξουρίου", href: "https://lixouricity.gr/%CF%80%CE%BF%CE%BB%CE%B9%CF%84%CE%B9%CF%83%CE%BC%CF%8C%CF%82/" },
  { label: "Ζωντανή ατζέντα KefaloniaPress", href: "https://www.kefaloniapress.gr/ekdiloseis-kefalonia/" },
];

const categoryGroup = (category: string) => {
  if (/μουσ|συναυλ|καντάδ|χορωδ|party|edm/i.test(category)) return "Μουσική";
  if (/πανηγ|παράδο|έθιμο|γαστρονομ/i.test(category)) return "Παράδοση & γεύση";
  if (/θέατρο|χορός|παιδ|παράσταση|διαγωνισ/i.test(category)) return "Θέατρο & χορός";
  if (/φεστιβάλ|κινηματογ|σινεμά/i.test(category)) return "Φεστιβάλ & σινεμά";
  if (/έκθεση|τέχνη|βιβλίο|ομιλία/i.test(category)) return "Τέχνη & λόγος";
  if (/αθλη|tennis|αγών/i.test(category)) return "Αθλητισμός";
  return "Άλλες εκδηλώσεις";
};

const categoryTone = (category: string) => {
  const group = categoryGroup(category);
  if (group === "Μουσική") return "music";
  if (group === "Παράδοση & γεύση") return "tradition";
  if (group === "Θέατρο & χορός") return "stage";
  if (group === "Φεστιβάλ & σινεμά") return "festival";
  if (group === "Τέχνη & λόγος") return "art";
  if (group === "Αθλητισμός") return "sport";
  return "other";
};

const todayInAthens = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Athens",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
};

const dateFromIso = (value: string) => new Date(`${value}T12:00:00+03:00`);

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("el-GR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(dateFromIso(iso));

const shortMonth = (iso: string) =>
  new Intl.DateTimeFormat("el-GR", { month: "short" })
    .format(dateFromIso(iso))
    .replace(".", "");

const endExclusive = (iso: string) => {
  const date = dateFromIso(iso);
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
};

const calendarUrl = (event: EventItem) => {
  const start = event.start.replaceAll("-", "");
  const details = `${event.description}\n\nΈλεγξε τις πληροφορίες με τον διοργανωτή πριν ξεκινήσεις.`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${start}/${endExclusive(event.end)}`,
    details,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

function EventCard({ event }: { event: EventItem }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const text = `${event.title} — ${event.dateLabel}, ${event.time} · ${event.location}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // The native share sheet can be dismissed without changing the page.
    }
  };

  return (
    <article className="event-card">
      <div className="date-tile" aria-label={event.dateLabel}>
        <strong>{Number(event.start.slice(8))}</strong>
        <span>{shortMonth(event.start)}</span>
      </div>
      <div className="event-copy">
        <div className="event-topline">
          <span className={`category category-${categoryTone(event.category)}`}>
            {event.category}
          </span>
          <span className="event-time">{event.time}</span>
        </div>
        <h3>{event.title}</h3>
        <p>{event.description}</p>
        <a
          className="location"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.location}, Κεφαλονιά`)}`}
          target="_blank"
          rel="noreferrer"
        >
          <span aria-hidden="true">⌖</span> {event.location}
        </a>
        <div className="event-actions">
          <a href={calendarUrl(event)} target="_blank" rel="noreferrer">+ Ημερολόγιο</a>
          <button type="button" onClick={share}>{copied ? "Αντιγράφηκε" : "Κοινοποίηση"}</button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const today = todayInAthens();
  const inSeason = today >= "2026-07-01" && today <= "2026-09-05";
  const [timeMode, setTimeMode] = useState<TimeMode>(inSeason ? "upcoming" : "all");
  const [area, setArea] = useState("Όλη η Κεφαλονιά");
  const [category, setCategory] = useState("Όλες οι κατηγορίες");
  const [query, setQuery] = useState("");

  const areas = useMemo(
    () => ["Όλη η Κεφαλονιά", ...new Set(events.map((event) => event.area))],
    [],
  );
  const categoryGroups = useMemo(
    () => ["Όλες οι κατηγορίες", ...new Set(events.map((event) => categoryGroup(event.category)))],
    [],
  );

  const visibleEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("el");
    return events.filter((event) => {
      if (timeMode === "upcoming" && event.end < today) return false;
      if (timeMode === "today" && !(event.start <= today && event.end >= today)) return false;
      if (area !== "Όλη η Κεφαλονιά" && event.area !== area) return false;
      if (category !== "Όλες οι κατηγορίες" && categoryGroup(event.category) !== category) return false;
      if (
        normalizedQuery &&
        !`${event.title} ${event.description} ${event.location} ${event.category}`
          .toLocaleLowerCase("el")
          .includes(normalizedQuery)
      ) return false;
      return true;
    });
  }, [area, category, query, timeMode, today]);

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, EventItem[]>();
    visibleEvents.forEach((event) => {
      const current = groups.get(event.start) ?? [];
      current.push(event);
      groups.set(event.start, current);
    });
    return [...groups.entries()];
  }, [visibleEvents]);

  const clearFilters = () => {
    setArea("Όλη η Κεφαλονιά");
    setCategory("Όλες οι κατηγορίες");
    setQuery("");
    setTimeMode(inSeason ? "upcoming" : "all");
  };

  return (
    <main>
      <nav className="topbar" aria-label="Κύρια πλοήγηση">
        <a className="brand" href="#top" aria-label="Κεφαλονιά Καλοκαίρι 2026">
          <span className="brand-mark" aria-hidden="true">κ</span>
          <span>Κεφαλονιά <b>Καλοκαίρι ’26</b></span>
        </a>
        <div className="topbar-actions">
          <a className="nav-link" href="#about">Για την καταγραφή</a>
          <div className="translate-control" aria-label="Μετάφραση σελίδας">
            <span aria-hidden="true">◎</span>
            <div id="google_translate_element" />
          </div>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="hero-sun" aria-hidden="true" />
        <div className="hero-wave wave-one" aria-hidden="true" />
        <div className="hero-wave wave-two" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow">Ιούλιος — Αύγουστος 2026</p>
          <h1>Όλο το καλοκαίρι<br /><em>σε ένα σημείο.</em></h1>
          <p className="hero-intro">
            Συναυλίες, πανηγύρια, θέατρο, σινεμά και γιορτές σε όλη την Κεφαλονιά.
            Βρες τι γίνεται κοντά σου και κράτησέ το στο ημερολόγιό σου.
          </p>
          <a className="primary-action" href="#events">Δες τις εκδηλώσεις <span aria-hidden="true">↓</span></a>
          <dl className="hero-stats">
            <div><dt>{events.length}</dt><dd>εκδηλώσεις</dd></div>
            <div><dt>{areas.length - 1}</dt><dd>περιοχές</dd></div>
            <div><dt>2</dt><dd>μήνες</dd></div>
          </dl>
        </div>
      </header>

      <section className="trust-note" aria-label="Σημαντική ενημέρωση">
        <span aria-hidden="true">i</span>
        <p><strong>Πριν ξεκινήσεις:</strong> Τα προγράμματα μπορεί να αλλάξουν. Επιβεβαίωσε ώρα και χώρο με τον διοργανωτή ή τον αρμόδιο Δήμο.</p>
      </section>

      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <p className="eyebrow dark">Βρες την επόμενη έξοδο</p>
            <h2>Τι παίζει στην Κεφαλονιά</h2>
          </div>
          <p className="result-count"><strong>{visibleEvents.length}</strong> αποτελέσματα</p>
        </div>

        <div className="filters" aria-label="Φίλτρα εκδηλώσεων">
          <div className="time-tabs" role="group" aria-label="Χρονικό διάστημα">
            <button className={timeMode === "upcoming" ? "active" : ""} onClick={() => setTimeMode("upcoming")}>Από τώρα</button>
            <button className={timeMode === "today" ? "active" : ""} onClick={() => setTimeMode("today")}>Σήμερα</button>
            <button className={timeMode === "all" ? "active" : ""} onClick={() => setTimeMode("all")}>Όλο το καλοκαίρι</button>
          </div>
          <label className="search-field">
            <span className="sr-only">Αναζήτηση</span>
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Αναζήτηση εκδήλωσης ή τόπου" />
          </label>
          <label>
            <span className="sr-only">Περιοχή</span>
            <select value={area} onChange={(event) => setArea(event.target.value)}>
              {areas.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Κατηγορία</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categoryGroups.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>

        {groupedEvents.length ? (
          <div className="event-groups">
            {groupedEvents.map(([date, dayEvents]) => (
              <section className="day-group" key={date} aria-labelledby={`date-${date}`}>
                <div className="day-heading">
                  <h3 id={`date-${date}`}>{date === today ? "Σήμερα · " : ""}{dayLabel(date)}</h3>
                  <span>{dayEvents.length} {dayEvents.length === 1 ? "εκδήλωση" : "εκδηλώσεις"}</span>
                </div>
                <div className="events-grid">
                  {dayEvents.map((event) => <EventCard event={event} key={event.id} />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">☀</span>
            <h3>Δεν βρήκαμε εκδήλωση με αυτά τα φίλτρα</h3>
            <p>Δοκίμασε άλλη περιοχή, κατηγορία ή ημερομηνία.</p>
            <button type="button" onClick={clearFilters}>Καθαρισμός φίλτρων</button>
          </div>
        )}
      </section>

      <section className="about" id="about">
        <div>
          <p className="eyebrow">Μια ανοιχτή πολιτιστική καταγραφή</p>
          <h2>Παράδοση και σύγχρονη δημιουργία, στο ίδιο νησί.</h2>
        </div>
        <div className="about-copy">
          <p>
            Οι καντάδες, οι βαρκαρόλες και τα πανηγύρια συναντούν τα μουσικά φεστιβάλ,
            το σύγχρονο θέατρο και τον κινηματογράφο. Από τα ερείπια των Παλιών Βλαχάτων
            μέχρι τις πλατείες του Αργοστολίου και του Ληξουρίου, ολόκληρη η Κεφαλονιά γίνεται σκηνή.
          </p>
          <p>
            Η σελίδα είναι ανεξάρτητη συγκεντρωτική καταγραφή και όχι επίσημο πρόγραμμα.
            Τελευταία επιμέλεια: 18 Ιουλίου 2026.
          </p>
          <div className="source-links">
            {officialSources.map((source) => (
              <a href={source.href} key={source.label} target="_blank" rel="noreferrer">{source.label} ↗</a>
            ))}
          </div>
        </div>
      </section>

      <footer>
        <p>Φτιαγμένο για κατοίκους, επισκέπτες και Κεφαλονίτες της διασποράς.</p>
        <div className="footer-links">
          <a href="https://github.com/pikos-apikos/event-atlas" target="_blank" rel="noreferrer">Source ↗</a>
          <a href="#top">Πίσω στην κορυφή ↑</a>
        </div>
      </footer>
    </main>
  );
}
