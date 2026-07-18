# Architecture

Event Atlas separates research, verification, normalized data, and presentation.

```mermaid
flowchart LR
    A[Public sources] --> B[Collectors]
    B --> C[Normalize]
    C --> D[Deduplicate]
    D --> E[Verify]
    E --> F[Region dataset]
    F --> G[Static calendar]
    G --> H[Change monitoring]
    H --> E
```

## Core rules

1. A public event is a claim, not a fact, until a source is attached.
2. Primary sources outrank aggregators, but conflicts are retained.
3. Every record carries retrieval and verification timestamps.
4. Deterministic normalization and deduplication precede model-assisted review.
5. Models may propose merges or corrections; the pipeline records provenance
   and confidence instead of hiding uncertainty.
6. The frontend remains region-agnostic and reads a region manifest plus a
   normalized event dataset.

## Current prototype

The first running implementation is the Kefalonia Summer 2026 calendar. Its
legacy dataset predates the provenance schema and is intentionally marked as a
prototype import. The next milestone is converting it to source-backed records.
