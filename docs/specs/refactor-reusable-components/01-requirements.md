# Requirements: Refactoring – wiederverwendbare Komponenten und Code-Optimierung

## 1. Ziel
Doppelt vorhandene UI-Muster und Code-Altlasten werden zu wenigen wiederverwendbaren Bausteinen zusammengeführt bzw. entfernt, damit zukünftige Änderungen (neue Section, neues Icon, neuer Button) an genau einer Stelle passieren. Es ist ein **reines Refactoring**: Optik und Verhalten der Seite bleiben unverändert. Ausnahmen sind nur die in Abschnitt 4 klar benannten Bugfixes/A11y-Punkte.

## 2. Ist-Zustand
Gefundene Duplikate und Auffälligkeiten (nur gelesen, nichts geändert):

**Wiederholte UI-Muster**
- Section-Überschrift (`span` mit `mb-4 block text-xl font-black uppercase tracking-wide text-accentPink-1`) steht 4x identisch in `app/_components/ProfileText.tsx` (2x), `Work.tsx`, `Work3D.tsx`. `Form.tsx` hat dieselbe Überschrift mit anderer Klassenreihenfolge, zusätzlich in einem unnötigen `<p>` gewrappt.
- Section-Wrapper (`w-full max-w-2xl scroll-mt-20 …` plus `id`) wiederholt sich in `Work.tsx`, `Work3D.tsx`, `ProfileText.tsx`, `Form.tsx`.
- Icon-Link (`Link target="_blank"` + Github/Linkedin-Icon mit Hover-Klassen) in `ProfileLogo.tsx` (2x) und `Project.tsx` (1x). Die Hover-Klassen sind jeweils kopiert.
- `Github.tsx` und `Linkedin.tsx` sind fast identische SVG-Wrapper (gleiche Props, gleiches `id="Capa_1"`, gleiche Default-Größe); doppelte `id`s im DOM.
- Buttons: `ProjectButton.tsx` (grün/pink Hover), der Submit-Button in `Form.tsx` und der Link-Button in `TextExpander.tsx` haben jeweils eigene, teils ähnliche Klassenlisten. In `Work3D.tsx` ist der Toggle-Button samt Label-Ternary doppelt vorhanden (oben und unten).
- Navigation: `Navigation.tsx` wiederholt 5x `<li><Link scroll href className=twMerge(linkStyles)>`; `twMerge` wird dort mit nur einem Argument aufgerufen (ohne Wirkung).
- Karten: `Project.tsx` und `Project3D.tsx` teilen Titel + Beschreibung (`TextExpander wordCount={30}`) mit leicht unterschiedlichem Markup.
- Projektfilter: `ProjektCarousel.tsx` und `Projects3D.tsx` filtern jeweils `projects.json` nach `type` (`"code"`/`"3d"`, `type` ist im Typ nur `string`).
- Section-Hintergrund-Wechsel in `app/page.tsx` ist manuell (`bg-custom1`/`bg-custom2` von Hand pro `SectionModul`).

**Code-Qualität**
- Ungenutzte Komponenten: `LoremIpsum.tsx`, `ProgressBar.tsx` (keine Importe; `ProgressBar` nutzt Inline-Style, der gegen die Konventionen verstößt).
- `app/page.tsx`: `Toaster`-Konfiguration inline mit hartkodierten Hex-Farben (`#16F0B3`, `#291D4F`, `#E8E5F2`) und Inline-Styles, obwohl Theme-Tokens existieren.
- `Form.tsx`: Magic Number `360` im Zähler zusätzlich zu `messageMaxLength`; Zähler-Schwelle `- 40` ebenfalls hartkodiert; drei fast identische Change-Handler; `eslint-disable`-Kommentar für `react-hooks/set-state-in-effect`; Statusmeldungen als Magic Strings, die zwischen `Form.tsx` und `app/_lib/actions.ts` dupliziert sind.
- Formatierung uneinheitlich: `Github.tsx`, `Linkedin.tsx`, `SectionModul.tsx`, `Header.tsx`, `ProgressBar.tsx` nutzen einfache Anführungszeichen/abweichende Klassenreihenfolge (nicht Prettier-konform laut CLAUDE.md).
- Kleinkram: `Project3D.tsx` hat `className=""` und `dark:bg-accentPink-1` an `<hr>` (kein Dark-Mode-Setup vorhanden), `ProjectButton.tsx` setzt `className = ""` als Default und hängt per Template-String an, `Project.tsx` nutzt Array-Index als `key` und `${title}`/`${github}` als überflüssige Template-Strings, `IframeVideo.tsx` nutzt `video ?? ""`, Dateiname des Typs ist `_types/Projext.ts` (Tippfehler), Komponentenname `page` in `app/page.tsx` ist kleingeschrieben.

**Bugs / A11y (Kandidaten für Ausnahmen vom "keine Verhaltensänderung"-Prinzip)**
- `Project.tsx`: Link auf `github` wird auch bei `github === null` gerendert (`href="null"`).
- Externe Links (`target="_blank"`) ohne `rel="noopener noreferrer"` und ohne zugänglichen Namen (Icons ohne `<title>`/`aria-label`; `Github` hat im Gegensatz zu `Linkedin` keinen `<title>`).
- `TextExpander.tsx` und `ProjectButton.tsx`: `<button>` ohne `type`; Expander ohne `aria-expanded`.
- `Form.tsx`: Fehlermeldung `"Error, could not sent message"` wird vom Client exakt verglichen, die Server Action liefert aber `` `Error, could not sent message, ${error}` `` – der Fehler-Toast erscheint daher bei Exceptions nie.
- `IframeVideo.tsx`: `<iframe>` mit generischem Titel "YouTube video player" für alle Videos.

## 3. User Stories
- Als Owner möchte ich Section-Überschrift, Section-Wrapper, Icon-Links und Buttons als wiederverwendbare Komponenten haben, damit ich Design-Änderungen nur einmal vornehmen muss.
- Als Owner möchte ich keine ungenutzten Komponenten und keine hartkodierten Farben/Magic Numbers im Code, damit die Codebasis den eigenen Konventionen entspricht.
- Als Besucher möchte ich, dass die Seite nach dem Refactoring exakt gleich aussieht und sich gleich verhält, damit nichts kaputtgeht.
- Als Besucher mit Screenreader/Tastatur möchte ich benannte, korrekt auszeichnete externe Links und Buttons, damit ich die Seite vollständig nutzen kann.

## 4. Akzeptanzkriterien

**Wiederverwendung**
- AK-1: Das Section-Überschrift-Markup (Klassenliste mit `text-xl font-black uppercase tracking-wide text-accentPink-1`) kommt im Projekt nur noch an einer Stelle vor; alle 5 bisherigen Verwendungen (ProfileText x2, Work, Work3D, Form) nutzen diese gemeinsame Komponente.
- AK-2: Der Section-Wrapper mit `scroll-mt-20` und `id` ist an einer Stelle definiert; die Anker `#home`, `#about`, `#work`, `#throwback`, `#contact` existieren weiterhin und die Navigation scrollt an dieselben Positionen wie vorher.
- AK-3: Github- und Linkedin-Link (inkl. Hover-Klassen) sind als eine wiederverwendbare Icon-Link-Komponente umgesetzt; die Klassenliste `transition-all duration-500 hover:scale-110 hover:fill-accentPink-1` steht nur noch einmal im Projekt. Größen bleiben: 48 px in `ProfileLogo`, 32 px in `Project`.
- AK-4: Die SVG-Icons verwenden keine doppelte `id="Capa_1"` mehr; im gerenderten DOM gibt es keine doppelten `id`s.
- AK-5: Die Navigation rendert ihre fünf Einträge aus einer einzigen Datenliste (Label + Anker); Reihenfolge, Texte und Hover-Optik bleiben identisch.
- AK-6: In `Work3D` ist der Toggle-Button mit Label nur einmal definiert (kein doppeltes Ternary); beide Buttons (oben/unten) zeigen weiterhin den gleichen Text und togglen den gleichen Zustand.
- AK-7: Gemeinsame Teile von `Project` und `Project3D` (Titel/Beschreibung mit 30-Wörter-Expander) sind nur dann zusammengeführt, wenn das visuelle Ergebnis beider Karten unverändert bleibt; andernfalls bleiben beide Komponenten getrennt (dann kurze Begründung im Design).
- AK-8: Der Filter nach Projekttyp ist an einer Stelle definiert (gemeinsamer Helfer oder typisierte Konstante); das Code-Carousel zeigt weiterhin genau die `type === "code"`-Projekte, die 3D-Sektion genau die `type === "3d"`-Projekte.

**Aufräumen**
- AK-9: `LoremIpsum.tsx` und `ProgressBar.tsx` sind gelöscht bzw. (falls Owner anders entscheidet, siehe Frage 1) bleiben ohne Inline-Style. `grep -r "LoremIpsum\|ProgressBar" app/` zeigt keine toten Komponenten.
- AK-10: In `app/` und `data/` steht keine Hex-Farbe (`#xxxxxx`) mehr in TSX-Dateien; die Toaster-Farben stammen aus den Theme-Tokens bzw. einer zentralen Konfiguration. Toast-Optik (Rahmen, Hintergrund, Textfarbe, Breite, Position, Dauer 5000 ms) bleibt visuell gleich.
- AK-11: `Form.tsx` verwendet `messageMaxLength` auch im Zeichenzähler (keine Literal-`360` mehr); die Warnschwelle (aktuell 40 Zeichen vor Limit) ist eine benannte Konstante. Zähler-Text und Farbumschlag bleiben identisch.
- AK-12: Die Statusstrings zwischen Server Action und Formular sind nur an einer Stelle definiert (gemeinsame Konstanten/Typ), `actions.ts` und `Form.tsx` importieren sie.
- AK-13: Der `eslint-disable`-Kommentar in `Form.tsx` ist entfernt, ohne dass `npm run lint` neue Fehler/Warnungen liefert; Reset der Felder nach erfolgreichem Senden funktioniert weiterhin.
- AK-14: Alle neuen/geänderten Dateien sind Prettier-konform (`npx prettier --check` ohne Befund); Komponenten nutzen doppelte Anführungszeichen und Semikolons.
- AK-15: Kleinkram bereinigt: kein `className=""`, kein `dark:`-Klassenpräfix ohne Dark-Mode-Setup, keine überflüssigen Template-Strings um einzelne Variablen, `key` in `Project.tsx` nicht mehr der Array-Index, Komponente in `app/page.tsx` heißt `Page`.
- AK-16: Die Typdatei `Projext.ts` ist (gemäß Frage 3) umbenannt; alle Importe sind angepasst.
- AK-17: Keine neuen Dependencies; keine neuen `any`, keine `console.log`, keine ungenutzten Imports.

**Bugfixes / A11y (bewusste Ausnahmen)**
- AK-18: Ein Projekt mit `github === null` rendert keinen GitHub-Link (kein `href="null"`). Für die aktuellen Daten ändert sich dadurch nichts sichtbar.
- AK-19: Alle `target="_blank"`-Links haben `rel="noopener noreferrer"` und einen zugänglichen Namen (z. B. "GitHub profile", "LinkedIn profile", "<Projekt> on GitHub"); beide Icons liefern gleichartig einen Namen.
- AK-20: Alle `<button>`-Elemente außer dem Submit-Button haben `type="button"`; der "show more/less"-Button hat `aria-expanded` passend zum Zustand.
- AK-21: Bei einer Exception in der Server Action zeigt das Formular den Fehler-Toast (Bugfix für die String-Diskrepanz); die Fehlerdetails (`${error}`) werden nicht mehr an den Client zurückgegeben.
- AK-22: Der `title` des Video-`iframe` ist pro Projekt eindeutig (z. B. enthält den Projekttitel).

**Regression / Querschnitt**
- AK-23: Quality Gate `npm run typecheck && npm run lint && npm run build` läuft fehlerfrei.
- AK-24: Visuell unverändert bei 375 px, 768 px und 1280 px Breite für alle fünf Sections (Vorher/Nachher-Screenshotvergleich durch Reviewer ohne sichtbare Abweichung), jeweils auch mit geöffneten 3D-Projekten und aufgeklapptem Text.
- AK-25: Funktionale Regression: Carousel-Navigation (Pfeile, Pagination, Tastatur), Expander "show more/less", 3D-Toggle, Kontaktformular (Validierung, Zeichenzähler, Erfolgs-/Fehler-Toast, Feld-Reset) funktionieren wie vorher.
- AK-26: Server Components bleiben Server Components: Neue Komponenten tragen `"use client"` nur, wenn sie Hooks/Events benötigen; `Work3D`, `Form`, `TextExpander`, `ProjektCarousel` bleiben die einzigen Client-Komponenten (plus ggf. begründete Ergänzungen).

## 5. Nicht-Ziele / Out of Scope
- Keine Design-/Layout-/Textänderungen, keine neuen Features, keine neuen Sections.
- Keine Änderung an `data/projects.json`-Inhalten (eigenes Feature `projekt-daten-bereinigen`).
- Kein Umbau des Kontaktformulars auf Server-seitige Validierung/Fehlerzustände pro Feld, kein Spam-/Rate-Limiting (eigenes Feature).
- Kein Dark-Mode, kein i18n, keine Tests-Infrastruktur, keine neue Dependency (z. B. kein UI-Kit, kein `clsx`/`cva`).
- Kein Austausch von Swiper, axios oder react-hot-toast.
- Keine Umbenennung von `Projekt*`-Dateien über das in Frage 3 Entschiedene hinaus.
- Keine Änderung an `.env*`, `tailwind.config.ts`-Tokens (außer falls Frage 2 es erfordert) und Deployment.

## 6. Entscheidungen
Entscheidungen des Owners (Antworten auf Abschnitt 7):
1. `LoremIpsum` und `ProgressBar` werden gelöscht.
2. Toaster-Farben kommen aus Theme-Tokens bzw. CSS-Variablen, die Optik bleibt gleich.
3. `Projext.ts` wird zu `Project.ts` umbenannt. `ProjektCarousel` bleibt unverändert. `Project` und `Project3D` bleiben getrennt, es werden nur Titel und Beschreibung geteilt, falls die Optik gleich bleibt.
4. Der Scope wird auf zwei Features aufgeteilt:
   - (a) dieses Feature `refactor-reusable-components`: UI-Bausteine, Aufräumen und A11y.
   - (b) separates Feature `refactor-contact-form`: AK-11 bis AK-13 und AK-21 (Form und Server Action). Diese ACs sind hier **out of scope**.

## 7. Offene Fragen
1. **Ungenutzte Komponenten `LoremIpsum` und `ProgressBar`: löschen oder behalten?**
   Empfehlung: Beide löschen (nicht verwendet, `ProgressBar` verletzt Inline-Style-Regel, in Git-Historie wiederherstellbar).
2. **Toaster-Farben: Theme-Tokens nutzen oder Hex-Werte als zentrale Konstante?** Die Hex-Werte (`#16F0B3`, `#291D4F`, `#E8E5F2`) sollten den Tokens `accentGreen-1`, `primary-*` entsprechen; Toaster erwartet aber CSS-Werte, keine Klassen.
   Empfehlung: Werte aus dem Tailwind-Theme (`tailwind.config.ts`/`resolveConfig`) oder CSS-Variablen beziehen; falls das zu aufwändig ist, `toastOptions.className` mit Tailwind-Klassen verwenden. Visuelles Ergebnis muss identisch bleiben.
3. **Soll `app/_types/Projext.ts` zu `Project.ts` umbenannt werden?**
   Empfehlung: Ja (Tippfehler, nur 4 Importstellen); `ProjektCarousel` bleibt wegen Scope unverändert, außer Owner wünscht es.
4. **Sollen `Project` und `Project3D` zu einer gemeinsamen Karte zusammengeführt werden?** Sie sehen bewusst unterschiedlich aus (Rahmen/Tech-Stack/Bild vs. Video/Trennlinie).
   Empfehlung: Nein, nur kleine gemeinsame Teile (Titel/Beschreibung) teilen, falls ohne Optikänderung möglich (AK-7).
5. **Dürfen die benannten Bugfixes/A11y-Punkte (AK-18 bis AK-22) in dieses Refactoring, oder separat als `fix/`-Feature?** Insbesondere AK-21 ändert Verhalten (Fehler-Toast erscheint künftig).
   Empfehlung: AK-18 bis AK-20 und AK-22 hier mitnehmen (klein, unsichtbar); AK-21 ebenfalls, da es ein klarer Bug ist und `Form.tsx`/`actions.ts` ohnehin angefasst werden.
6. **Scope-Aufteilung:** Das Paket ist relativ groß (UI-Bausteine, Form/Actions, Aufräumen).
   Empfehlung: Zwei Features: (a) `refactor-reusable-components` = AK-1 bis AK-10, AK-14 bis AK-20, AK-22 bis AK-26 (UI-Wiederverwendung, Aufräumen, A11y); (b) `refactor-contact-form` = AK-11 bis AK-13, AK-21 (Form + Server Action).
