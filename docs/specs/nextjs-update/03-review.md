# Review: nextjs-update

Geprüft: uncommittete Änderungen im Arbeitsbaum auf `chore/update-nextjs` (`git diff` gegen `HEAD`; `git diff main...HEAD` enthält nur die Spec-Commits) gegen `01-requirements.md` und `02-design.md` inkl. Owner-Entscheidungen.

## Urteil

**APPROVED**

Kein Blocker. Alle prüfbaren AKs sind erfüllt. AK-10 bis AK-13 kann der Reviewer nur teilweise prüfen. Sie bleiben Owner-Aufgabe im Browser bzw. auf Vercel (siehe „Manuell zu prüfen“). Vor dem Push sollten F-1 und F-2 erledigt sein.

## Quality Gate

Lokal mit Node `v22.23.1` (siehe F-1):

```
> tsc --noEmit
> eslint .
> next build
▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 58ms
  Creating an optimized production build ...
✓ Compiled successfully in 1188ms
  Running TypeScript ...
  Finished TypeScript in 924ms ...
  Collecting page data using 4 workers ...
✓ Generating static pages using 4 workers (3/3) in 421ms
  Finalizing page optimization ...
Route (app)
┌ ○ /
└ ○ /_not-found
```

Ergebnis: **grün**, keine Warnungen in typecheck, lint und build.

Zusätzlich ausgeführt:
- `npm ci`: erfolgreich (375 Pakete). Warnungen: `EBADENGINE` (required `24.x`, current `v22.23.1`) und `deprecated eslint@9.39.5`. Keine Peer-Dependency-Warnungen.
- `npm ls`: keine `invalid`/`missing`/`UNMET`-Einträge.
- `npm audit --omit=dev`: `found 0 vulnerabilities`.
- `npm audit` (gesamt): `5 vulnerabilities (1 moderate, 3 high, 1 critical)`, alle Dev und alle mit `npm audit fix` behebbar (siehe F-2).
- `npx prettier --check` auf alle geänderten Dateien: `All matched files use Prettier code style!`
- Smoke-Test `next start`: `<html data-scroll-behavior="smooth">` wird ausgeliefert. `/_next/image` liefert bei `q=66`, `75` und `100` jeweils 200, bei `q=50` 400. `images.qualities` greift also wie vorgesehen.
- Gebautes CSS stichprobenartig geprüft: Die Tokens aus `tailwind.config.ts` werden über `@config` korrekt erzeugt (`.bg-custom1`, `.bg-primary-8{background-color:#100b20cc}`, `.text-accentGreen-1`). Die Swiper-Overrides kommen mit `!important` heraus (`.swiper-button-next,.swiper-button-prev{color:#16f0b3!important}`, `.swiper-pagination{…position:absolute!important;bottom:0!important…}`). `rounded-xs`, `shadow-xs`, `backdrop-blur-xs` und `focus:outline-hidden` (inkl. Forced-Colors-Fallback) sind vorhanden.

## Akzeptanzkriterien

| AK | Status | Beleg |
| --- | --- | --- |
| AK-1 | erfüllt | `package.json`: `"next": "16.4.6"` und `"eslint-config-next": "16.4.6"`, beide exakt gepinnt. `npm ls` löst 16.4.6 auf. Die Stable-Version wurde laut `02-design.md` (Abschnitt 4) per Registry ermittelt. |
| AK-2 | erfüllt | `react`/`react-dom` `^19.3.1`, `@types/react` `^19.3.3`, `@types/react-dom` `^19.3.0`. `npm ci` ohne Peer-Warnungen, `npm ls` ohne invalid. |
| AK-3 | erfüllt | Tabelle in `02-design.md` Abschnitt 4 deckt alle 18 Pakete aus `package.json` ab, mit Entscheidung, Begründung und „Ist nach Update“. Kleine Lücke in der Spalte „Neueste“, siehe F-5. |
| AK-4 | erfüllt | Alle Patch- und Minor-Updates sind umgesetzt (axios 1.21.1, react-hot-toast 2.6.1, tailwind-merge 3.7.2, postcss 8.5.34, prettier 3.10.1, React 19.3.x). |
| AK-5 | erfüllt | Majors laut Owner-Entscheidung 2 freigegeben und umgesetzt: Next 16, Swiper 14, Tailwind 4, Prettier-Plugin 0.8, TS 6, `@types/node` 24. Zurückgestellt sind ESLint 10 (Plugin-Peers) und TS 7 (typescript-eslint `<6.1.0`), beide begründet. `@types/node` ^24 folgt K-4 bzw. Owner-Entscheidung 4. |
| AK-6 | erfüllt | `npm ci` läuft fehlerfrei durch. |
| AK-7 | erfüllt | `npm audit --omit=dev`: 0 Schwachstellen. Dev-Meldungen sind in `02-design.md` dokumentiert, die Begründung ist aber schwach (F-2). |
| AK-8 | erfüllt | Gate grün, keine Warnungen. Die Baseline (grün, keine Warnungen) ist in `02-design.md` dokumentiert. Einschränkung: nur unter Node 22 geprüft (F-1). |
| AK-9 | erfüllt (Build) / manuell (Dev) | `next lint` ist durch `eslint .` ersetzt (`package.json`, `eslint.config.mjs`). `images.qualities` steht in `next.config.ts:4-6`, `data-scroll-behavior` in `app/layout.tsx:19`. Der Build-Output hat keine Deprecation-Hinweise. Den Dev-Output konnte der Reviewer nicht sauber prüfen (siehe Hinweis unten). |
| AK-10 | nicht prüfbar | Nur im Browser prüfbar. Der Smoke-Test (HTML, Bild-Qualitäten, CSS-Ausgabe) ist unauffällig. |
| AK-11 | nicht prüfbar | Die Server Action ist unverändert (`app/_lib/actions.ts` nicht im Diff). `Form.tsx` ändert nur Klassen und einen Lint-Kommentar. Den Laufzeittest macht der Owner, unter Beachtung von K-2/K-3. |
| AK-12 | nicht prüfbar | Nur in der Browser-Konsole sichtbar. |
| AK-13 | nicht prüfbar | Vercel-Preview macht der Owner (R-9, R-10). |
| AK-14 | erfüllt | Alle Code-Änderungen dienen der Kompatibilität: v4-Klassenumbenennungen (`Project.tsx:20,34,38,43`, `Navigation.tsx:9`, `Form.tsx:34`), `globals.css` (Import, `@config`, Button-Cursor-Kompat, `!`-Suffix), Lint-Ausnahme `Form.tsx:39` (R-4, Owner-Entscheidung 7), `"type": "module"` (begründet, siehe F-4). Die Umsortierung der Klassen in `Form.tsx:53` und `Project.tsx:20` kommt von Prettier und ist funktional neutral (R-7). |
| AK-15 | erfüllt | `prettier --check` ist grün. `git log main..HEAD` enthält nur die zwei Spec-Commits, die Umsetzung ist uncommittet. |

## Findings

**F-1 (should): Gate und Tests liefen nicht auf der Ziel-Node-Version**
- Ort: `package.json` (`"engines": { "node": "24.x" }`), `.nvmrc` (`24`)
- Problem: Lokal läuft Node `v22.23.1`. `npm ci` warnt deshalb mit `EBADENGINE`. Auch die Baseline in `02-design.md` wurde unter Node 22 gemessen. Vercel baut wegen `engines` mit Node 24, und unter dieser Version ist das Gate nie gelaufen.
- Lösung: `nvm install 24 && nvm use` (liest `.nvmrc`), danach `rm -rf node_modules && npm ci && npm run typecheck && npm run lint && npm run build`. Erst dann pushen.

**F-2 (should): Dev-Schwachstellen sind ohne Breaking Change behebbar, bleiben aber stehen**
- Ort: `package-lock.json`; Begründung in `02-design.md`, Abschnitt „Umsetzungsstand“
- Problem: `npm audit` meldet 5 Dev-Schwachstellen (1 critical, 3 high: u. a. picomatch ReDoS, brace-expansion, cross-spawn). Laut FE Dev sind alle per `npm audit fix` ohne Breaking Change behebbar. R-8 erlaubt das Zurückstellen aber nur für Meldungen, die sich „ohne Upstream-Fix nicht beheben lassen“. Das trifft hier nicht zu. Formal ist AK-7 erfüllt, weil es nur Production betrifft. Das Feature-Ziel („alle Pakete prüfen und, wo risikoarm, aktualisieren“) wird aber unnötig verfehlt.
- Lösung: `npm audit fix` ausführen (ohne `--force`; ändert nur das Lockfile), danach `npm ci` und das Gate erneut. Den Abschnitt in `02-design.md` entsprechend anpassen.

**F-3 (nit): Tailwind 4 scannt auch `docs/` und erzeugt dadurch überflüssiges CSS**
- Ort: `app/_styles/globals.css:1`
- Problem: Die automatische Source-Erkennung von v4 durchsucht alle nicht ignorierten Dateien. Dazu gehört auch `docs/specs/**/*.md`. Deshalb landen z. B. `.rounded-sm` und weitere Klassen aus der Design-Doku im Produktions-CSS. Kein funktionaler Fehler, aber unnötige Bytes, die mit jeder neuen Spec mehr werden.
- Lösung: Unter dem Import `@source not "../../docs";` ergänzen und prüfen, dass `.rounded-sm` aus dem gebauten CSS verschwindet.

**F-4 (nit): `"type": "module"` geht über die Dateiliste im Design hinaus**
- Ort: `package.json` (letzte Zeile)
- Problem: In `02-design.md` Abschnitt 2 steht die Änderung nicht, sie ist aber im „Umsetzungsstand“ begründet (Warnung `MODULE_TYPELESS_PACKAGE_JSON` beim Laden von `tailwind.config.ts`). Die Begründung ist nachvollziehbar. Folge für später: Künftige `.js`-Dateien im Projekt-Root mit CommonJS (`module.exports`) würden brechen.
- Lösung: Akzeptieren. Optional im Commit-Text oder in CLAUDE.md erwähnen. Alternative ohne `type`: `tailwind.config.ts` → `tailwind.config.mts` (dann `@config`-Pfad anpassen).

**F-5 (nit): Spalte „Neueste (erwartet)“ ist nicht durchgehend verifiziert**
- Ort: `docs/specs/nextjs-update/02-design.md`, Abschnitt 4
- Problem: T-1 sollte die Spalte mit echten Registry-Werten überschreiben. Sie zeigt aber noch Annahmen (z. B. `swiper` „12.x“, `next` „16.x“, `@types/node` „2x.x“). Für die zurückgestellten Pakete steht die echte Neueste nur in der Spalte „Ist nach Update“ (ESLint 10.16.0, TS 7.0.2). Für `@types/node` fehlt sie ganz.
- Lösung: Spalte mit den `npm view`-Werten nachtragen, mindestens für `@types/node`.

**F-6 (nit): ESLint 9 ist laut npm „no longer supported“**
- Ort: `package.json` (`"eslint": "^9.39.5"`)
- Problem: `npm ci` meldet `deprecated eslint@9.39.5`. Das Zurückstellen von ESLint 10 ist korrekt begründet (Plugin-Peers von `eslint-config-next` 16.4.6). Der Zustand sollte aber nachverfolgt werden.
- Lösung: Folge-Ticket `chore/eslint-10` anlegen, sobald `eslint-config-next` ESLint 10 unterstützt.

## Manuell zu prüfen

- **Hinweis vorab:** Während des Reviews lief ein Dev-Server des Owners (PID 35099, Port 3000). Er wurde gestartet, bevor `package.json` zuletzt geändert wurde. Durch das `npm ci`/`npm run build` des Reviews liefert er jetzt HTTP 500 (`ENOENT .next/dev/required-server-files.json`). Das ist ein Umgebungsartefakt und kein Code-Fehler. **Dev-Server bitte neu starten** und dabei den Dev-Output auf Deprecation-Hinweise und `MODULE_TYPELESS_PACKAGE_JSON` prüfen (AK-9). Mit `"type": "module"` sollte die Warnung weg sein.
- **AK-10 Desktop und Mobile-Viewport:**
  - Navigation: Hintergrund-Blur (`backdrop-blur-xs`) und Smooth-Scroll zu `#home`/`#contact`. Es darf keine Warnung zu `scroll-behavior` in der Konsole erscheinen.
  - Carousel (Swiper 14): Pfeile grün, Hover pink, Größe und Position wie vorher (Swiper nutzt ab 12 SVG-Icons statt Icon-Font). Pagination-Bullets grün und in `.swiper-custom-pagination` oberhalb des Carousels. Swipe auf Touch, Tastaturbedienung der Pfeile.
  - 3D-Projekte inkl. Video-iframe.
  - Fonts (Roboto/Roboto Mono). Profilbild in voller Qualität (`quality={100}`), Projektbilder (`quality={66}`).
  - Tailwind-4-Optik im Vorher/Nachher-Vergleich: Radien und Schatten in den Projektkarten, `text-gray-500` am deaktivierten Button, Cursor `pointer` auf Buttons, Fokuszustand der Formularfelder (kein Outline, grüner Rahmen).
- **AK-11 Formular:** native Validierung (leere Felder, ungültige E-Mail, Mindestlänge). Fehlerfall über den Zweig `status !== 200` mit Toast. Erfolgsfall: Nachricht kommt in Telegram an, die Felder werden geleert. Der bekannte Altfehler K-3 bleibt bestehen (separates Fix).
- **AK-12:** Browser-Konsole frei von Hydration-Fehlern und React-Warnungen, auch nach Reload und Navigation über Anker.
- **AK-13:** Branch pushen, Vercel-Preview prüfen. Im Build-Log Node 24 bestätigen. Kein „Vulnerable version of Next.js“-Block mehr. Die Preview-URL liefert die Seite aus.
- Nach dem Merge (Owner): Abschnitt „Stack“ in CLAUDE.md auf Next 16 / Tailwind 4 aktualisieren, Hinweis auf `@config` beibehalten. README optional anpassen.
