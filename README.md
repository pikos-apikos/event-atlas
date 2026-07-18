# Event Atlas

**A source-backed local events engine, starting with Kefalonia.**

Event Atlas turns fragmented public programmes, organizer announcements, local
media posts, and community calendars into a fast, mobile-first regional events
guide. The first reference implementation is the live
[Kefalonia Summer 2026 calendar](https://kefalonia-kalokairi-2026.pikos.chatgpt.site).

The prototype already provides 117 events, date and area filters, search, map
links, calendar export, sharing, and automatic Google Translate. The next phase
is the important one: source-preserving research, verification, deduplication,
and change monitoring.

## Why this repository exists

Most local events are published as PDFs, posters, social posts, municipal
announcements, and articles that quickly become stale. Event Atlas treats every
listing as a versioned claim with provenance:

- source URL and publisher
- primary or secondary source classification
- retrieval and last-verification timestamps
- confidence and status
- visible conflicts, changes, and cancellations

See [Architecture](docs/ARCHITECTURE.md) and the initial
[region schema](regions/schema.ts).

## Repository shape

```text
app/                              Calendar UI
regions/schema.ts                 Source-backed event model
regions/greece/kefalonia/         First region and prototype dataset
docs/ARCHITECTURE.md              Research-to-publication pipeline
COMMERCIAL_LICENSE.md             Proprietary and white-label licensing
DATA_LICENSE.md                   Dataset and third-party content boundaries
```

## Run locally

Requires Node.js 22.13 or later.

```bash
npm ci
npm run dev
```

For a production build:

```bash
npm run build
```

## Status

This is an early public prototype. The current Kefalonia dataset was imported
from an initial research artifact and does not yet contain source URLs per
event. Do not present it as an official programme; verify important details
with the organizer or relevant municipality.

## License and commercial use

The software is licensed under [GNU AGPL v3 or later](LICENSE). Separate
commercial licenses are available for proprietary, white-label, and private
deployments; see [Commercial licensing](COMMERCIAL_LICENSE.md).

Event data and third-party content have separate provenance and rights
requirements described in [DATA_LICENSE.md](DATA_LICENSE.md).

Copyright © 2026 Yiannis Miliaresis.
