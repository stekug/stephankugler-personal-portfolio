# Requirements: Projektdaten und Carousel bereinigen

## 1. Ziel
Die Projekt-Sektionen sollen nur echte, vorzeigbare Inhalte enthalten. Platzhalter-/Testeinträge, Debug-Ausgaben und inhaltliche Duplikate wirken unprofessionell und werden entfernt bzw. korrigiert.

## 2. Ist-Zustand
- `data/projects.json` – 5 Einträge:
  - id 1 "Mealove" (code) und id 2 "The Wild Oasis" (code): echte Projekte.
  - id 3 "Mealove 3" (code): Duplikat von Mealove (gleiche GitHub-URL und gleiches Bild), Beschreibung ist Tastaturmüll ("dsfsdfwerwerwer…").
  - id 4 "EFTA - Flight School Training Academy " (3d): echtes Projekt, aber Titel mit Leerzeichen am Ende; `tech` und `image` sind Kopien von Mealove (React/Next.js/MongoDB, `/projects/mealove.png`), passen inhaltlich nicht zu einem 3D-Projekt.
  - id 5 "KLJasd alonmsd olkjas" (3d): Platzhalter mit Lorem ipsum, gleiche Video-URL wie id 4.
- `app/_components/ProjektCarousel.tsx` – Client-Komponente, filtert `type === "code"`; enthält zwei `console.log`-Aufrufe (`onSlideChange`, `onSwiper`).
- `app/_components/Projects3D.tsx` – filtert `type === "3d"` und rendert `Project3D`.
- Zugehörig: `app/_components/Project.tsx`, `app/_components/Project3D.tsx`, `app/_components/Work3D.tsx`, Bilder unter `public/projects/`.

## 3. User Stories
- Als Recruiter möchte ich nur echte Projekte mit sinnvollen Beschreibungen sehen, damit ich Stephans Arbeit richtig einschätzen kann.
- Als Besucher möchte ich im Carousel keine doppelten Einträge durchblättern, damit die Auswahl übersichtlich bleibt.
- Als Owner möchte ich keine Debug-Ausgaben in der Browser-Konsole der Live-Seite, damit die Seite sauber wirkt.

## 4. Akzeptanzkriterien
- AK-1: `data/projects.json` enthält keinen Eintrag mit Platzhalter-/Zufallstext oder Lorem ipsum (insbesondere id 3 und id 5 sind entfernt).
- AK-2: Kein Projekt kommt doppelt vor: Keine zwei Einträge teilen sich dieselbe `github`-URL (sofern nicht null) bzw. denselben Titel.
- AK-3: Das Code-Carousel zeigt genau die Projekte "Mealove" und "The Wild Oasis".
- AK-4: Die 3D-Sektion zeigt genau ein Projekt (EFTA), ohne Platzhalter-Eintrag.
- AK-5: Der Titel von EFTA hat kein führendes/abschließendes Leerzeichen.
- AK-6: Der EFTA-Eintrag enthält keine `tech`-Angabe, die offensichtlich von Mealove kopiert wurde (Wert gemäß Entscheidung zu Frage 1).
- AK-7: Das Bild des EFTA-Eintrags ist nicht das Mealove-Bild (gemäß Frage 2), oder es ist nachweislich nicht sichtbar gerendert.
- AK-8: `ProjektCarousel.tsx` enthält keine `console.log`-Aufrufe; `grep -r "console.log" app/` liefert keine Treffer.
- AK-9: Carousel-Verhalten bleibt unverändert: Pfeil-Navigation und klickbare Pagination funktionieren per Maus und Tastatur.
- AK-10: Mit nur 2 Slides werden Navigation und Pagination korrekt dargestellt (keine leeren Slides, kein Layout-Bruch) auf Mobile (375 px), Tablet und Desktop.
- AK-11: Alle verbleibenden Einträge haben die in den jeweiligen Komponenten benötigten Felder befüllt; es gibt keinen Laufzeitfehler und keine leere Darstellung.
- AK-12: `npm run typecheck && npm run lint && npm run build` laufen fehlerfrei.

## 5. Nicht-Ziele / Out of Scope
- Neue Projekte hinzufügen oder Texte inhaltlich umschreiben (außer Korrektur der unter AK-5/6 genannten Fehler).
- Redesign des Carousels oder der Projektkarten.
- Umstellung der Datenquelle (z. B. CMS) oder Typisierung von `projects.json` (ggf. eigenes Feature).
- Anpassung der Texte in `Work3D.tsx`.
- Löschen ungenutzter Bilddateien in `public/projects/`, außer sie sind eindeutig verwaist (Entscheidung beim Architect).

## 6. Offene Fragen
1. Was soll bei EFTA im Feld `tech` stehen (z. B. "Cinema 4D, Unreal Engine")? Empfehlung: ja, genau diese beiden Tools; Owner bestätigt.
2. Gibt es ein passendes Vorschaubild für EFTA? Empfehlung: Owner liefert eins; bis dahin klären, ob `Project3D` das Bild überhaupt nutzt, sonst Feld auf `null` setzen.
3. Soll die Bereinigung (Daten und console.log) in einem Feature bleiben? Empfehlung: ja, klein genug.

## 7. Entscheidungen
1. EFTA `tech`: "Cinema 4D, Unreal Engine".
2. EFTA `image`: Feld auf `null` setzen (kein Bild). Der Architect prüft, ob Typ/Komponenten (`Project3D`) `null` zulassen, und passt sie bei Bedarf minimal an.
3. Scope: ein einziges Feature (Daten und console.log zusammen).
