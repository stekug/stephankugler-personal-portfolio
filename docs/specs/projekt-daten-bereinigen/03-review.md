# Review: Projektdaten und Carousel bereinigen (2. Lauf)

Branch: `feat/projekt-daten-bereinigen` gegen `main`
Geprüft: die Commits `25f5236`, `913381a` und `fb8f717` (Feature) sowie `e7fd84e` (Spec). Dazu die **noch nicht committeten** Änderungen der Nachbesserung zu F-1 in `app/_components/ProjektCarousel.tsx` und `docs/specs/projekt-daten-bereinigen/02-design.md`, siehe F-4.
Ebenfalls auf dem Branch, aber nicht Teil des Features: `00d8107`, `bc86af5`, `17a38fa` und `514847e` (Agent-Setup und Workflow), siehe F-3.

## Urteil

**APPROVED**

Der Blocker F-1 aus dem ersten Lauf ist behoben. Alle prüfbaren Akzeptanzkriterien sind im Code erfüllt. Offen sind nur die visuelle Abnahme im Browser (T-5) und das Committen der Nachbesserung (F-4).

## Quality Gate

`npm run typecheck && npm run lint && npm run build`: **grün** (Exit-Code 0)

```
> tsc --noEmit
> next lint
✔ No ESLint warnings or errors
> next build
   ▲ Next.js 15.1.7
 ✓ Compiled successfully
 ✓ Generating static pages (4/4)
Route (app)                              Size     First Load JS
┌ ○ /                                    50.8 kB         160 kB
└ ○ /_not-found                          979 B           106 kB
+ First Load JS shared by all            105 kB
```

Zusätzlich:

- `grep -rn "console.log" app/`: keine Treffer (Exit-Code 1)
- `npx prettier --check` auf alle geänderten Dateien: "All matched files use Prettier code style!"
- Bundle: Die Route `/` wächst durch das Modul `A11y` um 1,5 kB (49,3 → 50,8 kB). Das ist für die Barrierefreiheit angemessen.

## Akzeptanzkriterien

| AK    | Status         | Beleg                                                                                                                                                                                                                                                                       |
| ----- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AK-1  | erfüllt        | `data/projects.json` enthält nur noch 3 Einträge (ids 1, 2 und 4). id 3 und id 5 sind entfernt (Commit `913381a`).                                                                                                                                                                  |
| AK-2  | erfüllt        | Die Titel sind eindeutig. `github` enthält zwei verschiedene URLs (`data/projects.json:8`, `:20`) und einmal `null` (`:30`).                                                                                                                                                                  |
| AK-3  | erfüllt (Code) | Der Filter `type === "code"` (`app/_components/ProjektCarousel.tsx:14-16`) trifft genau id 1 und id 2.                                                                                                                                                                        |
| AK-4  | erfüllt (Code) | Der Filter `type === "3d"` (`app/_components/Projects3D.tsx:5`) trifft nur id 4.                                                                                                                                                                                            |
| AK-5  | erfüllt        | `data/projects.json:26`: Der Titel hat kein Leerzeichen am Rand.                                                                                                                                                                                                                       |
| AK-6  | erfüllt        | `data/projects.json:29`: `"tech": "Cinema 4D, Unreal Engine"`.                                                                                                                                                                                                              |
| AK-7  | erfüllt        | `data/projects.json:31`: `"image": null`. Der Typ steht in `app/_types/Projext.ts:8`.                                                                                                                                                                                                         |
| AK-8  | erfüllt        | `app/_components/ProjektCarousel.tsx:21-27` enthält kein `onSlideChange`/`onSwiper` mehr. `grep` findet keine Treffer.                                                                                                                                                                                   |
| AK-9  | erfüllt (Code) | `app/_components/ProjektCarousel.tsx:7`, `:22`: `A11y` ist eingebunden. Laut `node_modules/swiper/modules/a11y.mjs:157`, `:166` und `:181-183` werden die Pfeile und, bei `clickable: true`, auch die Bullets fokussierbar (`tabIndex=0`, `role="button"`). Der Keydown-Handler für Enter/Space ist registriert (`:198`, `:308`). Maus: unverändert. |
| AK-10 | nicht prüfbar  | Nur im Browser sichtbar. Der Code erzeugt genau 2 Slides ohne `loop`.                                                                                                                                                                                                        |
| AK-11 | erfüllt (Code) | `app/_components/Project.tsx:27-36` rendert `<Image>` nur bei gesetztem `image`. Alle Felder, die von `Project3D.tsx` genutzt werden, sind bei EFTA befüllt. Das Prerendering läuft fehlerfrei.                                                                                                                  |
| AK-12 | erfüllt        | Das Quality Gate ist grün, siehe oben.                                                                                                                                                                                                                                                      |

## Abgleich mit dem Design

- T-1, T-2 und T-3 sind unverändert korrekt umgesetzt, siehe erster Lauf.
- T-4 ist umgesetzt, und zwar genau so wie im Design und in der Owner-Entscheidung zu R-1 beschrieben: nur `A11y` aus `swiper/modules`, keine neue Dependency und kein `Keyboard`-Modul (kein Scope Creep). Die Abweichung ist in `02-design.md` (Abschnitt „Abweichungen“) nachvollziehbar dokumentiert. Statt des Browser-Tests dient der statische Beleg aus F-1 (1. Lauf).
- Die Änderungen in `02-design.md` sind sonst nur Prettier-Formatierung der Tabellen und Codeblöcke. Inhaltlich hat sich nichts verändert.
- T-5 (manuelle Abnahme) liegt beim Owner.

## Findings

**F-1 – erledigt – `app/_components/ProjektCarousel.tsx:7`, `:22`**
`A11y` wurde wie vorgeschlagen ergänzt. Erledigt. Das Fokus-Styling muss noch im Browser geprüft werden (siehe unten, Punkt 3).

**F-2 – nit – `app/_components/Project.tsx:49`** (Bestand, Out of Scope laut R-3)
`href={`${github}`}` erzeugt bei `github === null` den Link `"null"`. Das betrifft heute keine Code-Karte. Vorschlag: als Folge-Feature erfassen, damit der Link nur bei gesetztem `github` gerendert wird.

**F-3 – nit – Branch-Inhalt**
`git log main..HEAD` enthält neben dem Feature auch Commits zum Agent-Setup (`00d8107`, `bc86af5`, `17a38fa`, `514847e`). `00d8107` weicht mit `feat:` vom Präfix-Stil der Historie (`Feat:`) ab. Vorschlag an den Owner: Beim PR bewusst entscheiden, ob das Setup mitgemergt oder vorher separat nach `main` gebracht wird.

**F-4 – nit – Arbeitsverzeichnis**
Die Nachbesserung (`app/_components/ProjektCarousel.tsx`, `docs/specs/projekt-daten-bereinigen/02-design.md`) und dieses Review liegen nur im Arbeitsverzeichnis und sind nicht committet. Laut Workflow committen die Agenten nicht automatisch. Vorschlag an den Owner, vor dem PR zu committen, z. B. `Feat: Swiper-A11y-Modul für Tastaturbedienung des Carousels ergänzen` und `Docs: Review projekt-daten-bereinigen`.

## Manuell zu prüfen (Browser, `npm run dev`)

1. Das Code-Carousel zeigt genau „Mealove“ und „The Wild Oasis“, jeweils mit Bild. Die 3D-Sektion zeigt genau EFTA mit Video und ohne Bild.
2. Bei 375 px, 768 px und 1280 px: keine leeren Slides und kein Layout-Bruch. Die Pagination zeigt 2 Bullets. Deaktivierte Pfeile sind als deaktiviert erkennbar (R-4). Der eigene Pagination-Container sitzt trotz `.swiper-pagination`-Override in `app/_styles/globals.css:51` richtig (R-5).
3. Tastatur: Tab erreicht den Prev- und den Next-Pfeil sowie die Bullets. Ein deaktivierter Pfeil wird übersprungen. Enter und Space blättern. Der Fokus-Indikator ist sichtbar und hat auf `bg-custom*` ausreichend Kontrast. Falls der Browser-Standard-Outline nicht ausreicht, bitte als Folge-Finding erfassen.
4. Screenreader (optional): Pfeile werden als „Previous slide“/„Next slide“ angesagt, die Live-Region meldet den Slide-Wechsel.
5. Die Browser-Konsole bleibt beim Laden und Blättern frei von Logs und Fehlern.
