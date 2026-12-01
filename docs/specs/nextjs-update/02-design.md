# Design: Next.js- und Paket-Update

Grundlage ist `01-requirements.md` (freigegeben). Abschnitt 7 „Entscheidungen“ überschreibt frühere Abschnitte: Alle Majors werden mitgenommen, Tailwind 4 ist in Scope, `next`/`eslint-config-next` bleiben exakt gepinnt, die Node-Version legt das Design fest.

> **Hinweis zu Versionsnummern:** Der Architect hatte keinen Zugriff auf die npm-Registry. Die Spalte „Neueste (erwartet)“ in Abschnitt 4 gibt den Kenntnisstand wieder. T-1 ermittelt die echten Werte mit `npm view` / `npm outdated` und trägt sie ein. Liefert die Registry eine **höhere Major** als hier angenommen (z. B. Next 17, ESLint 11, TypeScript 7, Prettier 4), gilt die Regel aus Abschnitt 6 (R-1): Breaking Changes prüfen und im Zweifel dem Owner melden, bevor umgesetzt wird.

---

## 1. Ansatz

**Grundidee: schrittweise statt Big Bang.** Jeder Task hebt ein Paket bzw. eine fachlich zusammenhängende Gruppe an und hinterlässt ein grünes Quality Gate. So kann der Owner kleinteilig committen und bei einem Problem gezielt zurückrollen.

1. **Zuerst den Vercel-Block beseitigen, mit minimalem Risiko.** Next wird zunächst auf den **neuesten gepatchten 15.x-Patchstand** gehoben (gleiche Major, keine Breaking Changes). Damit verschwindet die „Vulnerable version“-Sperre. Ab hier gibt es einen deploybaren Zwischenstand, auf den man notfalls zurückfallen kann.
2. **Danach die Next-Major (16.x).** Next, `eslint-config-next`, React und die React-Typen werden zusammen angehoben. Diese Pakete bilden eine Peer-Gruppe und lassen sich nicht sinnvoll trennen. Da Next 16 `next lint` entfernt, wird **im selben Task** auf die ESLint-CLI mit nativer Flat-Config aus `eslint-config-next` umgestellt. Sonst wäre das Quality Gate rot.
3. **Danach jede weitere Major einzeln:** ESLint, TypeScript, Swiper und Tailwind 4 (mit Prettier-Plugin).
4. **Node:** Node **24.x (LTS)** wird festgelegt, über `engines` in `package.json` und eine neue `.nvmrc`. `@types/node` folgt derselben Major.

### Alternativen bei der Tailwind-4-Migration (einziger Punkt mit echten Optionen)

- **Option A (empfohlen): Kompatibilitätsweg mit `@config`.** Die Datei `tailwind.config.ts` bleibt unverändert die Quelle der Tokens. `globals.css` bindet sie per `@config "../../tailwind.config.ts";` ein. Umgestellt werden nur PostCSS-Plugin, Import-Direktive, umbenannte Utilities und Preflight-Unterschiede.
  - Vorteile: kleinster Diff (AK-14). Die Konvention in CLAUDE.md („Theme-Tokens aus `tailwind.config.ts`“) bleibt wahr. Kein Codemod schreibt viele Dateien um.
- **Option B: CSS-first mit `@theme` über `npx @tailwindcss/upgrade`.** Die Tokens wandern nach `globals.css` (`--color-primary-1` …), `tailwind.config.ts` wird gelöscht.
  - Vorteil: das „idiomatische“ v4-Setup.
  - Nachteile: Der Codemod ändert ungefragt viele Dateien, auch Klassen-Reihenfolgen. Er verlangt einen sauberen Arbeitsbaum. CLAUDE.md wäre danach in einem zentralen Punkt falsch.
  - Sinnvoll als eigenes Folge-Feature (`tailwind-css-first`).

Empfehlung: **Option A.** Die Umstellung auf CSS-first ist rein strukturell und bringt für die Website keinen Nutzen.

### Konflikte mit den Requirements bzw. dem Bestand (nicht still gelöst)

- **K-1 Turbopack:** Abschnitt 5 nennt „Turbopack-Produktionsbuild“ als experimentelles Nicht-Ziel. Ab Next 16 ist Turbopack aber **stabil und Standard** für `next dev` und `next build`.
  - Empfehlung: den Default akzeptieren. Das Projekt hat keine eigene Webpack-Konfiguration, also ist das Risiko gering.
  - Alternative: `"build": "next build --webpack"` behält Webpack bei. → **Owner-Entscheidung.**
- **K-2 AK-11 „Validierung zeigt Toast“:** Die Validierung läuft heute über native HTML-Constraints (`required`, `minLength`, `type="email"`). Das zeigt Browser-Hinweise, **keinen** Toast. Das AK beschreibt also nicht den Ist-Zustand.
  - Empfehlung: AK-11 so lesen, dass der Ist-Zustand erhalten bleibt (native Validierung).
- **K-3 AK-11 „Fehlerfall zeigt Toast“ – bestehender Bug:** Die Server Action liefert im `catch` den Text `Error, could not sent message, ${error}`. `Form.tsx` vergleicht aber exakt mit `"Error, could not sent message"`. Bei einem Netzwerk- oder Telegram-Fehler erscheint deshalb **kein** Toast. Nur der Fall `status !== 200` zeigt einen. Das gilt schon vor dem Update.
  - Empfehlung: nicht in diesem Feature fixen (AK-14), sondern eigener `fix/kontaktformular-fehlertoast`. Der Reviewer prüft den Fehlerfall am Zweig `status !== 200` bzw. dokumentiert den Altfehler. → **Owner-Entscheidung.**
- **K-4 `@types/node` vs. „alle Majors“:** `@types/node` muss zur **Laufzeit-Node-Major** passen, nicht zur neuesten Typ-Major. Sonst beschreiben die Typen APIs, die auf Vercel nicht existieren. Daher `^24` passend zu Node 24, auch wenn es `@types/node` 25/26 gibt. Das ist eine bewusste Abweichung von Entscheidung 2 und wird in der Tabelle so dokumentiert.

---

## 2. Betroffene Dateien

| Pfad                                                                           | neu/ändern/löschen      | Zweck                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                                                                 | ändern                  | Versionen, `lint`-Skript `eslint .`, `engines.node`, `@eslint/eslintrc` entfernen, `@tailwindcss/postcss` hinzufügen                                       |
| `package-lock.json`                                                            | ändern                  | Wird von `npm install` neu erzeugt (AK-6)                                                                                                                  |
| `.nvmrc`                                                                       | neu                     | `24`, lokale Node-Version passend zu Vercel                                                                                                                |
| `eslint.config.mjs`                                                            | ändern                  | `FlatCompat` raus, native Flat-Configs `eslint-config-next/core-web-vitals` und `eslint-config-next/typescript` plus `globalIgnores`                       |
| `next.config.ts`                                                               | ändern                  | `images.qualities: [66, 75, 100]`. Next 16 erlaubt sonst nur `75`, und `quality={100}` (ProfileLogo) bzw. `{66}` (Project) würden still umgebogen          |
| `app/layout.tsx`                                                               | ändern                  | `data-scroll-behavior="smooth"` auf `<html>`, um die Next-Hinweise zu `scroll-behavior: smooth` zu vermeiden (AK-9). Sonst keine Änderung                  |
| `tsconfig.json`                                                                | ändern (automatisch)    | `next build`/`next dev` 16 schreibt u. a. `jsx: "react-jsx"` und `.next/dev/types/**/*.ts` in `include`. Übernehmen, nicht von Hand ändern                 |
| `postcss.config.mjs`                                                           | ändern                  | `tailwindcss: {}` → `"@tailwindcss/postcss": {}`                                                                                                           |
| `app/_styles/globals.css`                                                      | ändern                  | `@tailwind …` → `@import "tailwindcss";` + `@config "../../tailwind.config.ts";`, Kompat-Base-Styles (Button-Cursor), ggf. `!important`-Syntax in `@apply` |
| `.prettierrc`                                                                  | ändern                  | `"tailwindStylesheet": "./app/_styles/globals.css"` (Pflicht ab `prettier-plugin-tailwindcss` 0.7 mit Tailwind 4)                                          |
| `app/_components/Project.tsx`                                                  | ändern                  | v4-Umbenennungen: `rounded-sm` → `rounded-xs` (3×), `shadow-sm` → `shadow-xs`                                                                              |
| `app/_components/Navigation.tsx`                                               | ändern                  | `backdrop-blur-sm` → `backdrop-blur-xs`                                                                                                                    |
| `app/_components/Form.tsx`                                                     | ändern                  | `focus:outline-none` → `focus:outline-hidden`. Ggf. ESLint-Ausnahme für `set-state-in-effect`, siehe R-4                                                   |
| `tailwind.config.ts`                                                           | unverändert             | Bleibt Token-Quelle (Option A). `content` wird von v4 ignoriert, schadet aber nicht                                                                        |
| übrige Komponenten, `data/projects.json`, `app/_types/`, `app/_lib/actions.ts` | unverändert             | Keine Code-Anpassung nötig, siehe Abschnitt 4                                                                                                              |
| `README.md`                                                                    | optional ändern         | Zeile 10 „Next.js 15“ → „Next.js 16“ (Doku, keine Website-Inhalte). Owner entscheidet                                                                      |
| `CLAUDE.md`                                                                    | **nicht durch Agenten** | Abschnitt „Stack“ nennt Next 15 / Tailwind 3. Der Owner passt ihn nach dem Merge an                                                                        |

---

## 3. Komponenten-Design

Es gibt **keine neuen Komponenten** und keine Änderung an Props, Server-/Client-Grenzen oder Datenfluss.

- Client Components bleiben `Form`, `ProjektCarousel`, `TextExpander` und `Work3D`. Alles andere bleibt Server Component.
- `layout.tsx` (Server Component) bekommt nur das Attribut:
  ```tsx
  <html data-scroll-behavior="smooth">
  ```
  Das fehlende `lang`-Attribut ist ein bekannter A11y-Mangel. Es ist bewusst **nicht** Teil dieses Features (AK-14) und ein Kandidat für ein Folge-Fix.
- `Form.tsx`: `useActionState` (React 19) ist in Next 16 bzw. React 19.2 unverändert. Die Server Action `sendMessage(prevState: unknown, formData: FormData)` bleibt unverändert.
- `ProjektCarousel.tsx`: Die Swiper-API (`Swiper`, `SwiperSlide`, `Navigation`/`Pagination`/`A11y`, `swiper/css*`) wird bei der Swiper-Major auf Änderungen geprüft (T-7). Codeänderungen sind nur bei Bruch vorgesehen.

---

## 4. Daten & Typen

- `data/projects.json`, `app/_types/Projext.ts`, `app/_lib/actions.ts`: **keine Änderungen.**
- Next 16 verlangt für lokale Bilder mit Query-String `images.localPatterns`. Die Pfade in `projects.json` (`/projects/*.png`) haben keinen Query-String, also nicht nötig.
- `next/font/google` (Roboto, Roboto Mono): keine API-Änderung.

### Paketübersicht (AK-3)

„Ist“ = Range in `package.json` bzw. aufgelöste Version im aktuellen Lockfile. „Neueste (erwartet)“ = Kenntnisstand, **in T-1 per `npm view <pkg> version` verifizieren und überschreiben**. Der FE Dev ergänzt nach Abschluss die Spalte „Ist nach Update“.

| Paket                         | Ist (Range / Lock) | Neueste (erwartet) | Art         | Entscheidung                                                                                                     | Begründung                                                                                                                  | Task                   | Ist nach Update                                                                                                                                                        |
| ----------------------------- | ------------------ | ------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next`                        | `15.1.7` / 15.1.7  | 16.x               | Major       | aktualisieren, exakt pinnen                                                                                      | Vercel-Block (Sicherheitslücke). Erst 15.x-Patch, dann 16                                                                   | T-3, T-4               | 16.4.6 (exakt)                                                                                                                                                         |
| `eslint-config-next`          | `15.1.7` / 15.1.7  | = `next`           | Major       | aktualisieren, exakt pinnen, gleiche Version wie `next` (AK-1)                                                   | Muss zu `next` passen. Ab 16 native Flat-Config                                                                             | T-3, T-4               | 16.4.6 (exakt)                                                                                                                                                         |
| `react`                       | `^19.0.0` / 19.0.0 | 19.2.x             | Minor       | aktualisieren                                                                                                    | Peer von Next 16. Enthält Sicherheitsfixes für Server Components                                                            | T-3/T-4                | 19.3.1                                                                                                                                                                 |
| `react-dom`                   | `^19.0.0` / 19.0.0 | 19.2.x             | Minor       | aktualisieren                                                                                                    | wie `react`                                                                                                                 | T-3/T-4                | 19.3.1                                                                                                                                                                 |
| `@types/react`                | `^19` / 19.0.10    | 19.2.x             | Minor       | aktualisieren                                                                                                    | passend zu React 19.2                                                                                                       | T-4                    | 19.3.3                                                                                                                                                                 |
| `@types/react-dom`            | `^19` / 19.0.4     | 19.2.x             | Minor       | aktualisieren                                                                                                    | passend zu React 19.2                                                                                                       | T-4                    | 19.3.0                                                                                                                                                                 |
| `axios`                       | `^1.8.1` / 1.8.3   | 1.x (neueste)      | Minor       | aktualisieren                                                                                                    | Sicherheitsfixes in 1.x, keine Breaking Changes                                                                             | T-2                    | 1.21.1                                                                                                                                                                 |
| `react-hot-toast`             | `^2.5.2` / 2.5.2   | 2.6.x              | Minor       | aktualisieren                                                                                                    | keine Breaking Changes                                                                                                      | T-2                    | 2.6.1                                                                                                                                                                  |
| `swiper`                      | `^11.2.4` / 11.2.4 | 12.x               | Major       | aktualisieren (vorbehaltlich T-7)                                                                                | Major mit CSS-/Icon-Änderungen (Navigation-Pfeile). Visuell prüfen                                                          | T-7                    | 14.5.0 (11.2.4 hatte kritische Prototype-Pollution, GHSA-hmx5-qpq5-p643)                                                                                               |
| `tailwind-merge`              | `^3.0.2` / 3.0.2   | 3.x                | Minor       | aktualisieren                                                                                                    | v3 ist bereits für Tailwind 4 ausgelegt                                                                                     | T-2                    | 3.7.2                                                                                                                                                                  |
| `tailwindcss`                 | `^3.4.1` / 3.4.17  | 4.x                | Major       | aktualisieren (Option A)                                                                                         | Owner-Entscheidung 2                                                                                                        | T-8                    | 4.3.5                                                                                                                                                                  |
| `@tailwindcss/postcss`        | –                  | 4.x                | neu         | hinzufügen (dev)                                                                                                 | Tailwind 4 liefert das PostCSS-Plugin als eigenes Paket. **Begründete neue Dependency**                                     | T-8                    | 4.3.5                                                                                                                                                                  |
| `postcss`                     | `^8` / 8.5.3       | 8.5.x              | Patch       | aktualisieren                                                                                                    | keine Breaking Changes                                                                                                      | T-2                    | 8.5.34                                                                                                                                                                 |
| `prettier`                    | `^3.5.2` / 3.5.2   | 3.x                | Minor       | aktualisieren                                                                                                    | keine Breaking Changes (bei 4.x: R-1)                                                                                       | T-2                    | 3.10.1                                                                                                                                                                 |
| `prettier-plugin-tailwindcss` | `^0.6.11` / 0.6.11 | 0.7.x              | Major (0.x) | aktualisieren mit Tailwind 4                                                                                     | 0.7 braucht für v4 `tailwindStylesheet`. Zusammen mit T-8, damit die Sortierung zur Tailwind-Version passt                  | T-8                    | 0.8.1                                                                                                                                                                  |
| `eslint`                      | `^9` / 9.21.0      | 10.x               | Major       | aktualisieren, **falls** `eslint-config-next` es unterstützt (Peer-Range), sonst neuestes 9.x und zurückgestellt | Plugins in `eslint-config-next` (react, import, jsx-a11y) hinken ESLint-Majors oft hinterher                                | T-5                    | 9.39.5 (ESLint 10.16.0 zurückgestellt: Plugins in eslint-config-next 16.4.6 (import, jsx-a11y, react) erlauben nur ESLint <=9, npm ls meldet invalid)                  |
| `@eslint/eslintrc`            | `^3` / 3.3.0       | –                  | –           | **entfernen**                                                                                                    | Nur für `FlatCompat` nötig, das mit der nativen Flat-Config von `eslint-config-next` 16 entfällt                            | T-4                    | entfernt                                                                                                                                                               |
| `typescript`                  | `^5` / 5.7.3       | 5.9.x bzw. 6.x     | Minor/Major | auf neueste Version, die `next build` unterstützt                                                                | Next nutzt die TS-Compiler-API. Eine native TS-7-Version ohne kompatible JS-API wäre technisch inkompatibel → zurückstellen | T-2 (5.x), T-6 (Major) | 6.0.3 (~6.0; TS 7.0.2 zurückgestellt: typescript-eslint verlangt <6.1.0, Peer-Override nötig; `swiper/css`-Typen fehlten mit TS 6 nur bei Swiper 11, mit Swiper 14 ok) |
| `@types/node`                 | `^20` / 20.17.19   | 2x.x               | Major       | auf `^24`                                                                                                        | Muss zur Laufzeit Node 24 passen (K-4). Neuere Typ-Majors bewusst nicht                                                     | T-2                    | 24.19.4                                                                                                                                                                |

Transitive Dev-Findings (picomatch, brace-expansion, cross-spawn, flatted, @humanfs/node): per `npm audit fix` (ohne `--force`) durch den Owner behoben, `package-lock.json` angepasst, keine Direktabhängigkeit betroffen. Nicht zurückgestellt.

Server Actions: keine Änderung.

---

## 5. Styling/A11y

### Tokens

Unverändert `primary-*`, `accentGreen-*`, `accentPink-*`, `bg-custom1/2` aus `tailwind.config.ts`, eingebunden über `@config`. Es entstehen keine neuen Farben und keine Inline-Styles.

### Tailwind 3 → 4: geprüfte Unterschiede im Bestand

| v4-Änderung                                                                                     | Fundstellen                                                                            | Maßnahme                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Skala verschoben: `shadow-sm` → `shadow-xs`, `rounded-sm` → `rounded-xs`, `blur-sm` → `blur-xs` | `Project.tsx` (`rounded-sm` 3×, `shadow-sm` 1×), `Navigation.tsx` (`backdrop-blur-sm`) | umbenennen, damit die Optik gleich bleibt                                                                                                                                                                        |
| `outline-none` bedeutet jetzt `outline-style: none`. Das alte Verhalten heißt `outline-hidden`  | `Form.tsx` `focus:outline-none`                                                        | → `focus:outline-hidden`. Der Fokus bleibt in Forced-Colors-Modi sichtbar, die Optik ändert sich nicht                                                                                                           |
| `ring` Standardbreite 3px → 1px                                                                 | nur `focus:ring-0`                                                                     | keine Maßnahme                                                                                                                                                                                                   |
| Standard-Rahmenfarbe ist jetzt `currentColor` statt `gray-200`                                  | alle `border*` haben eine explizite Token-Farbe. `hr` in `Project3D` hat `border-0`    | keine Maßnahme (verifiziert per Grep)                                                                                                                                                                            |
| Preflight: `<button>` hat `cursor: default`                                                     | `Form.tsx`, `ProjectButton.tsx`, `TextExpander.tsx`                                    | Kompat-Snippet in `globals.css`: `@layer base { button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; } }`                                                                                    |
| `hover:` greift nur auf Geräten mit Hover (`@media (hover: hover)`)                             | alle `hover:`-Klassen                                                                  | Desktop unverändert. Auf Touch-Geräten bleiben Hover-Farben nach dem Tippen nicht mehr „kleben“. **Empfehlung: akzeptieren.** Für exakt altes Verhalten: `@custom-variant hover (&:hover);` → Owner-Entscheidung |
| `@tailwind base/components/utilities` entfällt                                                  | `globals.css`                                                                          | `@import "tailwindcss";`                                                                                                                                                                                         |
| `@apply … !important`                                                                           | `globals.css` (Swiper-Overrides, 4×)                                                   | Wenn v4 die Form nicht verarbeitet, auf Suffix-Syntax umstellen (`@apply text-accentGreen-1!;` bzw. pro Klasse `!`). Die Wirkung bleibt gleich                                                                   |
| `theme("colors.primary.1")` in CSS                                                              | `.spinner`, `.spinner-mini` (aktuell im Code **ungenutzt**)                            | Bleibt. v4 unterstützt `theme()` weiter. Nur anpassen, falls der Build fehlschlägt                                                                                                                               |
| Standardpalette in OKLCH                                                                        | `text-gray-500` (disabled Button), `bg-black`                                          | Minimale Farbabweichung bei `gray-500`, praktisch nicht sichtbar. Akzeptiert                                                                                                                                     |
| Ungültige Klassen `text-md`, `text-l`                                                           | `Navigation.tsx`                                                                       | Schon in v3 wirkungslos. Bleiben unverändert (AK-14)                                                                                                                                                             |

### Weitere Punkte

- **Responsive:** Breakpoints `sm`/`md` sind in v4 identisch. Es gibt keine Änderung am responsiven Verhalten.
- **A11y:** keine Verschlechterung. `outline-hidden` statt `outline-none` ist für Forced-Colors leicht besser. `A11y`-Modul von Swiper bleibt aktiv, die `alt`-Texte bleiben unverändert.
- **Browser-Support:** Tailwind 4 setzt Safari ≥ 16.4, Chrome/Edge ≥ 111 und Firefox ≥ 128 voraus (Cascade Layers, `@property`, `color-mix`). Ältere Browser bekommen ein kaputtes Styling. Siehe R-6.

---

## 6. Risiken

- **R-1 Versionen weichen vom Kenntnisstand ab.** Liefert `npm view` eine neuere Major als hier angenommen (Next 17, ESLint 11, TS 7, Prettier 4, Swiper 13 …), ist deren Bewertung nicht Teil dieses Designs.
  - Regel: Changelog und Upgrade-Guide prüfen. Ist der Upgrade ohne Code- oder Verhaltensänderung möglich, wird er umgesetzt.
  - Sonst: Umsetzung stoppen und Rückmeldung an den Owner, mit Notiz in der Tabelle.
- **R-2 Weitere Next-16-Breaking-Changes.** Geprüft und für den Bestand irrelevant:
  - async `params`/`cookies`/`headers`: nicht genutzt
  - `middleware` → `proxy`: nicht vorhanden
  - AMP, `serverRuntimeConfig`, `next/legacy/image`: nicht genutzt
  - Mindestens Node 20.9 und TS 5.1: erfüllt

  Neu relevant sind nur `next lint` (T-4), `images.qualities` (T-4), Turbopack als Default (K-1) und die automatischen `tsconfig.json`-Änderungen.

- **R-3 `eslint .` lintet mehr als `next lint`.** Jetzt werden auch Root-Dateien (`*.config.*`) geprüft. Mögliche neue Meldungen:
  - Fehler beheben, sofern sie trivial und verhaltensneutral sind.
  - Warnungen gegenüber der Baseline aus T-1 dokumentieren (AK-8).
- **R-4 Neue React-Hooks-Regeln.** `eslint-config-next` 16 bringt `eslint-plugin-react-hooks` 7 mit Compiler-nahen Regeln. `Form.tsx` setzt State in `useEffect` (Formular-Reset nach Erfolg). `react-hooks/set-state-in-effect` kann das melden.
  - Kein Refactoring in diesem Feature (AK-14).
  - Stattdessen `// eslint-disable-next-line react-hooks/set-state-in-effect -- Reset nach Server-Action-Ergebnis, Refactoring in Folge-Feature` auf genau die betroffene Zeile, im Review begründet.
  - Alternative für den Owner: Folge-Feature, das den Reset in die Action-Antwort verlagert.
- **R-5 Swiper 12.** Die Navigation-Pfeile haben sich geändert (Icons/CSS). Die globalen Overrides (`text-accentGreen-1`, Hover pink) könnten nicht mehr greifen oder Größe und Position verschieben sich. Die Custom-Pagination (`el: ".swiper-custom-pagination"`) muss sichtbar geprüft werden.
  - Lässt sich die Optik nur mit nennenswerten CSS-Änderungen halten, wird Swiper auf neuestem 11.x **zurückgestellt** und dem Owner gemeldet.
- **R-6 Browser-Support Tailwind 4.** Besucher mit sehr alten Browsern (z. B. iOS < 16.4) sehen ein defektes Layout. Für ein Portfolio ist das vertretbar. Der Owner muss es aber bewusst akzeptieren.
- **R-7 Prettier-Plugin 0.7 / v4-Sortierung.** Die Klassenreihenfolge kann sich in formatierten Dateien ändern. Nur geänderte Dateien formatieren (CLAUDE.md). Unberührte Dateien behalten die alte Reihenfolge, was funktional egal ist.
- **R-8 `npm audit`.** Dev-Dependencies (ESLint-Plugins u. Ä.) können Meldungen behalten, die sich ohne Upstream-Fix nicht beheben lassen. AK-7 betrifft nur Production: `npm audit --omit=dev` muss frei von High/Critical sein. Rest wird dokumentiert.
- **R-9 Vercel-Node-Version.** `engines.node: "24.x"` überschreibt die Projekteinstellung. Vercel zeigt dann eine Warnung im Build-Log. Der Owner prüft in den Vercel-Projekteinstellungen, ob 24.x angeboten wird. Falls nicht, auf die höchste angebotene LTS ausweichen und `@types/node` mitziehen.
- **R-10 Nicht abgedeckt:**
  - Die Altfehler K-2/K-3 und fehlendes `lang` auf `<html>`.
  - Visuelle Regressionstests sind manuell (kein Screenshot-Tooling im Projekt).
  - Agenten können kein Vercel-Preview auslösen. Push und Prüfung macht der Owner (AK-13).

---

## 7. Tasks

Nach **jedem** Task: `npm install` bzw. `npm ci`, das Quality Gate `npm run typecheck && npm run lint && npm run build` und `npx prettier --write <geänderte Dateien>`. Nichts committen. Commit-Vorschlag mit Dateiliste an den Owner.

- [x] **T-1 Bestandsaufnahme & Baseline** (keine Codeänderung)
  - `node -v` notieren. `npm outdated`, `npm view <pkg> version` für alle Pakete und `npm audit --omit=dev` ausführen. Werte in die Tabelle in Abschnitt 4 eintragen.
  - Quality Gate auf dem **alten** Stand laufen lassen und Warnungen als Baseline notieren (für AK-8).
  - Majors gegen R-1 prüfen.
  - → AK-3, AK-8 (Baseline)
- [x] **T-2 Node festlegen + risikoarme Patch/Minor-Updates** (`Chore: Node 24 und Patch-/Minor-Updates`)
  - `engines: { "node": "24.x" }` und `.nvmrc` mit `24` anlegen. `@types/node` auf `^24`.
  - `axios`, `react-hot-toast`, `tailwind-merge`, `postcss`, `prettier` auf die neuesten Versionen innerhalb der Major. `typescript` auf neuestes 5.x.
  - → AK-3, AK-4, AK-6
- [x] **T-3 Next auf neuesten 15.x-Patch** (`Fix: Next.js 15.x Sicherheitsupdate`)
  - `next` und `eslint-config-next` exakt auf denselben neuesten `15.x.y`. `react`/`react-dom` auf die neueste kompatible 19.x.
  - Prüfen, dass `npm install` keine Peer-Warnungen ausgibt. Mit `next build` hat der Owner hier einen deploybaren Zwischenstand und kann optional sofort ein Preview testen.
  - Eine Deprecation-Warnung von `next lint` in 15.5+ ist hier noch akzeptiert und verschwindet in T-4.
  - → AK-2, AK-4, AK-7 (Teil)
- [x] **T-4 Next 16 + ESLint-CLI-Migration** (`Chore: Update auf Next.js 16`)
  - `next` und `eslint-config-next` exakt auf die neueste stabile Version (AK-1). `react`/`react-dom`/`@types/react`/`@types/react-dom` auf die neueste 19.x.
  - `lint`-Skript → `eslint .`. `eslint.config.mjs` auf native Flat-Configs umstellen:
    ```js
    import { defineConfig, globalIgnores } from "eslint/config";
    import nextVitals from "eslint-config-next/core-web-vitals";
    import nextTs from "eslint-config-next/typescript";
    export default defineConfig([
      ...nextVitals,
      ...nextTs,
      globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
    ]);
    ```
  - `@eslint/eslintrc` entfernen. `next.config.ts` → `images: { qualities: [66, 75, 100] }`. `layout.tsx` → `data-scroll-behavior="smooth"`. Automatische `tsconfig.json`-Änderungen übernehmen.
  - Lint-Funde nach R-3/R-4 behandeln.
  - Dev- und Build-Output auf Deprecation-Warnungen prüfen.
  - → AK-1, AK-2, AK-4, AK-5, AK-9, AK-12 (Teil)
- [x] **T-5 ESLint-Major** (`Chore: Update ESLint`)
  - Peer-Range der Plugins in `eslint-config-next` prüfen (`npm ls eslint`, Install-Warnungen). Ist sie kompatibel, ESLint auf die neueste Major heben.
  - Sonst neuestes 9.x, in der Tabelle als zurückgestellt begründet und dem Owner gemeldet.
  - → AK-3, AK-5
- [x] **T-6 TypeScript-Major** (`Chore: Update TypeScript`)
  - Auf die neueste Major heben, wenn `npm run typecheck` und `next build` grün sind und Next keine Inkompatibilität meldet.
  - Sonst bleibt es beim neuesten 5.x, begründet.
  - Mögliche neue `strict`-Fehler nur verhaltensneutral beheben.
  - → AK-3, AK-5, AK-8
- [x] **T-7 Swiper-Major** (`Chore: Update Swiper`)
  - `swiper` auf die neueste Major. Upgrade-Guide gegen `ProjektCarousel.tsx` und die Overrides in `globals.css` prüfen.
  - Im Browser prüfen: Pfeilfarbe und Hover, Pagination-Position und -Farbe, Swipe auf Mobile, Tastaturbedienung.
  - Bei unvermeidbarer Optikänderung nach R-5 vorgehen.
  - → AK-5, AK-10 (Carousel), AK-14
- [x] **T-8 Tailwind 4 + Prettier-Plugin** (`Chore: Migration auf Tailwind CSS 4`)
  - `tailwindcss@4` und `@tailwindcss/postcss` installieren, `prettier-plugin-tailwindcss` auf 0.7.x heben.
  - `postcss.config.mjs` umstellen. In `globals.css` `@import "tailwindcss";` und `@config "../../tailwind.config.ts";` setzen, plus Button-Cursor-Kompat und ggf. `!important`-Syntax.
  - `.prettierrc` um `tailwindStylesheet` ergänzen.
  - Klassen in `Project.tsx`, `Navigation.tsx` und `Form.tsx` laut Tabelle in Abschnitt 5 umbenennen.
  - Visueller Vorher/Nachher-Vergleich (Screenshots vor T-8 anfertigen) auf Desktop und Mobile.
  - → AK-5, AK-10, AK-14, AK-15
- [x] **T-9 Abschlussprüfung & Doku** (keine Codeänderung, nur Tabelle/Notizen)
  - `rm -rf node_modules && npm ci` ausführen. `npm audit --omit=dev` und `npm audit` laufen lassen und dokumentieren. Quality Gate gegen die Baseline vergleichen. `npx prettier --check` auf alle geänderten Dateien.
  - Browser-Test nach AK-10 bis AK-12 auf Desktop und Mobile-Viewport:
    - Konsole: keine Fehler, keine Hydration-Warnungen.
    - Navigation und Smooth-Scroll.
    - Carousel und 3D-Projekte inkl. Video-iframe.
    - Fonts, Profilbild-Qualität.
    - Formular: native Validierung, Fehlerfall `status !== 200` (K-2/K-3), Erfolgsfall Telegram. Die `.env*` nicht lesen.
  - Spalte „Ist nach Update“ ausfüllen.
  - Hinweisliste für den Owner: Branch pushen, Vercel-Preview und Node-Einstellung prüfen (AK-13), CLAUDE.md und optional README anpassen.
  - → AK-3, AK-6, AK-7, AK-8, AK-10, AK-11, AK-12, AK-13, AK-15

---

## 8. Traceability

| AK    | Tasks                                                          |
| ----- | -------------------------------------------------------------- |
| AK-1  | T-4 (T-3 als Zwischenschritt)                                  |
| AK-2  | T-3, T-4                                                       |
| AK-3  | T-1, T-2, T-5, T-6, T-9                                        |
| AK-4  | T-2, T-3, T-4                                                  |
| AK-5  | T-4, T-5, T-6, T-7, T-8                                        |
| AK-6  | T-2 (laufend in jedem Task), T-9                               |
| AK-7  | T-3, T-9                                                       |
| AK-8  | T-1 (Baseline), T-6, T-9 (jeder Task hält das Gate grün)       |
| AK-9  | T-4                                                            |
| AK-10 | T-7, T-8, T-9                                                  |
| AK-11 | T-9 (mit K-2/K-3)                                              |
| AK-12 | T-4, T-9                                                       |
| AK-13 | T-9 (Owner pusht und prüft Vercel, R-9)                        |
| AK-14 | T-7, T-8 (verhaltensneutrale Änderungen, Begründung im Review) |
| AK-15 | T-8, T-9 (Prettier nach jedem Task, kein Commit)               |

## Freigabe & Entscheidungen (Owner)

Design freigegeben. Branch bleibt `chore/update-nextjs`. Alle Empfehlungen des Architects (Entscheidungen 1–7) übernommen:

1. Turbopack-Build (Next-16-Default) akzeptiert.
2. Formular-Validierung: heutiger Stand (native Browser-Validierung, kein Toast) bleibt; AK-11 entsprechend.
3. Bestehender Formular-Fehlertoast-Bug: separates Fix-Feature, nicht hier.
4. `@types/node` bleibt auf `^24`.
5. Hover-Verhalten auf Touch (Tailwind 4) akzeptiert.
6. Mindest-Browserversionen von Tailwind 4 akzeptiert.
7. Lint in `Form.tsx`: gezielte Ausnahme mit Begründung statt Umbau.

## Umsetzungsstand und Abweichungen (FE Dev)

Baseline (T-1, Stand Lockfile via `npm ci`, Node v22.23.1): Gate grün, keine Warnungen. `npm audit --omit=dev`: 9 Findings (3 critical: next, swiper, form-data). Hinweis: `node_modules` war vor T-1 nicht zum Lockfile passend (Next 16.4.6 installiert), Baseline wurde nach `npm ci` gemessen.

Ergebnis (T-9, nach `rm -rf node_modules && npm ci`): Gate grün, keine Warnungen im Output. `npm audit --omit=dev`: 0 Vulnerabilities. `npm audit` gesamt: 5 Dev-Findings (picomatch, brace-expansion, cross-spawn, flatted, @humanfs/node), alle transitiv über `eslint-config-next`/ESLint. Diese Dev-Findings sind nicht mehr zurückgestellt: Der Owner hat sie per `npm audit fix` (ohne `--force`) behoben, danach 0 Vulnerabilities gesamt (`package-lock.json` entsprechend geändert).

Nacharbeit aus dem Review: F-3 umgesetzt, `@source not "../../docs";` in `app/_styles/globals.css`, damit Tailwind die Spec-Dokumente nicht nach Klassen scannt. F-2 dokumentiert (siehe oben).

Abweichungen:

- **T-3:** Neueste 15.x ist 15.5.29 (backport), wurde als Zwischenstand genutzt. `next lint`-Deprecation erschien wie erwartet.
- **T-4:** `eslint` musste dort auf neuestes 9.x (^9.39.5) angehoben werden, weil `eslint/config` (`defineConfig`) in 9.21 nicht exportiert wird. `Form.tsx`: gezielte `eslint-disable-next-line react-hooks/set-state-in-effect` (R-4). `tsconfig.json`: `jsx: "react-jsx"` und `.next/dev/types/**/*.ts` von Next gesetzt, Formatierung per Prettier zurückgesetzt.
- **T-5:** ESLint 10 zurückgestellt (siehe Tabelle). Neu prüfen, sobald `eslint-config-next` bzw. dessen Plugins ESLint 10 erlauben.
- **T-6:** TypeScript 6.0.3 statt 7.x (siehe Tabelle).
- **T-7:** Swiper 14.5.0 (nicht 12): 11.x und 12.x sind laut Advisory verwundbar. Klassen (`swiper-button-*`, `swiper-pagination-*`) und Navigation-CSS unverändert (Pfeile nutzen `currentColor`), keine Codeänderung nötig. Visuelle Prüfung steht aus.
- **T-8:** `@apply ... !important` auf Suffix-Syntax umgestellt (`!` an jeder Utility). **Zusätzlich `"type": "module"` in `package.json`**, weil Tailwind 4 beim Laden von `tailwind.config.ts` sonst eine `MODULE_TYPELESS_PACKAGE_JSON`-Warnung im Build ausgibt (AK-8). `postcss.config.mjs`, `eslint.config.mjs` sind bereits ESM. Prettier-Plugin 0.8 sortiert Klassen in `Project.tsx` und `Form.tsx` teils um (z. B. `lowercase` ans Ende), funktional neutral (R-7).
- T-9: Browser-Tests (AK-10 bis AK-13) konnten nicht durchgeführt werden, siehe Bericht an den Owner.
