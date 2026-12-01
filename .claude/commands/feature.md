---
description: Startet den Agent-Workflow (Requirements → Architect → FE Dev → Reviewer) für ein neues Feature
argument-hint: <Feature-Idee>
---

Führe den Agent-Workflow für folgende Idee aus: $ARGUMENTS

Du bist der Orchestrator. Du schreibst selbst keinen Feature-Code, sondern delegierst an die Subagents `requirements`, `architect`, `fe-dev`, `reviewer` und hältst die Gates ein. Übergabe nur über Dateien in `docs/specs/<slug>/`.

## Ablauf
1. **Slug** aus der Idee ableiten (kebab-case, kurz) und dem Owner nennen. Prüfen, dass `docs/specs/<slug>/` noch nicht existiert.
2. **Requirements**: Subagent `requirements` mit Idee und Slug starten.
   - Offene Fragen aus seiner Antwort dem Owner per Rückfrage stellen, Antworten in `01-requirements.md` unter "Entscheidungen" ergänzen.
   - **GATE 1:** Zusammenfassung zeigen und ausdrücklich auf Freigabe des Owners warten. Bei Änderungswünschen Subagent erneut starten.
3. **Architect**: Subagent `architect` mit Slug starten.
   - **GATE 2:** Zusammenfassung, Task-Liste und Risiken zeigen und auf Freigabe warten. Bei Änderungswünschen erneut starten.
4. **FE Dev**: Mit `git branch --show-current` prüfen, ob du auf `feat/<slug>` bist (nie auf `main` arbeiten). Falls nicht: den Owner bitten, den Branch anzulegen bzw. zu wechseln (Branch-Befehle sind per Sperre in `.claude/settings.json` blockiert). Dann Subagent `fe-dev` starten.
5. **Reviewer**: Subagent `reviewer` starten.
   - Bei `CHANGES REQUESTED`: `fe-dev` mit Verweis auf `03-review.md` erneut starten, danach `reviewer` erneut. Maximal 2 Schleifen, danach an den Owner eskalieren.
6. **Abschluss**: Kurzbericht an den Owner (Commit-Vorschläge mit Dateiliste je Schritt/Task, Quality-Gate-Ergebnis, Review-Urteil, manuelle Prüfhinweise). Weder committen noch pushen noch PR erstellen – das macht der Owner.

## Regeln
- **Niemand committet automatisch, auch nicht der Orchestrator.** Alle Änderungen bleiben uncommittet im Arbeitsbaum. Nach jedem Schritt (Requirements, Design, jeder fe-dev-Lauf) nennst du dem Owner die geänderten Dateien und einen Commit-Nachrichtenvorschlag; der Owner prüft und committet kleinteilig selbst.
- Gates nie überspringen, auch nicht bei "offensichtlich" kleinen Features.
- Subagents erhalten nur Slug und Dateipfade, keine eigene Interpretation von dir.
- Bei Blockern (unklares Design, fehlschlagendes Gate) stoppen und dem Owner berichten.
