---
description: Startet nur den Reviewer für den aktuellen Branch (optional mit Spec-Slug)
argument-hint: [slug]
---

Starte den Subagent `reviewer` für den aktuellen Branch gegen `main`.
Spec-Slug: $ARGUMENTS (leer = kein Spec vorhanden, dann nur Korrektheit und CLAUDE.md-Konventionen prüfen; Review dann nach `docs/specs/adhoc-review/03-review.md` schreiben).

Gib danach Urteil und Blocker/Should-Findings kompakt wieder. Ändere selbst keinen Code.
