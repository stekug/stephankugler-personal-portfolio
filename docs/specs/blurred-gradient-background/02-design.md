# Design: Geblurter Gradient-Hintergrund

Bezug: `01-requirements.md` (freigegeben, Gate 1). Owner-Entscheidungen: statisch (1), über die Seitenhöhe verteilt und mitscrollend, nicht zufällig (2).

## 0. Befunde zum Bestand (wichtig für das Design)

- **Stack weicht von CLAUDE.md ab** (bekannt aus früheren Specs): `next 16.4.6`, `tailwindcss ^4.3.5` mit `@config "../../tailwind.config.ts"` in `globals.css`, `eslint .` statt `next lint`. Das Design richtet sich nach dem tatsächlichen Bestand (Tailwind-4-Klassen wie `isolate`, `-z-10`, `theme()` in CSS).
- **`theme()` in `globals.css` ist bereits etabliertes Muster** (`.spinner`, `theme("colors.primary.1")`). Damit lassen sich Token-Farben in komplexen CSS-Werten verwenden, ohne Hex-Werte oder Inline-Styles.
- `bg-custom1`/`bg-custom2` werden nur in `app/page.tsx` und `app/_components/SectionModul.tsx` verwendet (sonst nur in `docs/`).
- Die Basisfarben `rgb(14,15,34)` und `rgb(47,20,82)` existieren heute **nur** innerhalb der `backgroundImage`-Tokens `custom1/2`, nicht als Farb-Token. Wenn diese Tokens entfernt werden (AK-10), müssen die Farben als Farb-Token weiterleben (AK-8).
- **Die Seitenhöhe ist nach oben offen:** `Work3D` blendet per Toggle alle 3D-Projekte inklusive Videos ein; `TextExpander` verlängert Texte. Bei 360 px Breite kann die Seite deutlich mehr als 10 Viewport-Höhen haben. Eine Komposition mit fester Blob-Anzahl reicht also nicht. Sie muss sich beliebig lang fortsetzen, ohne sichtbar zu kacheln (AK-4, AK-6, AK-15).
- `<body>` hat bereits `relative` (Containing Block für eine `absolute inset-0`-Ebene) und `bg-black`. `body`-Hintergrund wird mangels `html`-Hintergrund auf den Canvas übertragen.
- Navigation: `fixed top-0 z-50 bg-primary-8 backdrop-blur-xs`, Toaster: `position: fixed`, z-index 9999 (react-hot-toast). Beide liegen über einer Ebene mit `-z-10`.
- **Kontrast, schon heute knapp:** `text-accentPink-1` (#E8469B, relative Luminanz ≈ 0,239) hat gegenüber dem heute hellsten Hintergrundpunkt `rgb(47,20,82)` (L ≈ 0,017) nur **≈ 4,3:1**. Für große Schrift (Überschriften `SectionHeading` 20 px black, `ProfileLogo` 4xl) reicht das (≥ 3:1). Für **kleine pinke Texte** (Zeichenzähler in `Form.tsx` im Warnzustand `text-sm font-bold`, Hover-Zustand des `TextExpander`-Buttons `text-sm`) wird 4,5:1 **schon heute** verfehlt. Siehe Risiko R-1 und offene Owner-Entscheidung.

## 1. Ansatz

Eine einzige dekorative Hintergrundebene `PageBackground` als erstes Kind von `<body>` (`absolute inset-0 -z-10`, `pointer-events-none`, `aria-hidden`). Damit ist sie automatisch genau so hoch wie die Seite, scrollt mit dem Inhalt und hängt nicht an Section-Grenzen. Die Sections verlieren ihre Hintergründe.

Die Optik entsteht **ausschließlich aus mehreren `radial-gradient`-Ebenen** (weich von Token-Farbe zu `transparent` auslaufende Ellipsen) in einer CSS-Klasse `.page-background` in `globals.css`. Jede Ebene wiederholt sich vertikal (`repeat-y`) mit **eigener Periode**:

- **Zwei Rhythmus-Ebenen** mit gleicher Periode (160lvh), um 80lvh versetzt, links bzw. rechts. Dadurch liegt **garantiert alle 80lvh ein Blob-Zentrum**, abwechselnd links und rechts. So ist AK-4 per Konstruktion erfüllt, und zwei aufeinanderfolgende Viewports unterscheiden sich (AK-6).
- **Drei Variations-Ebenen** mit paarweise teilerfremden Perioden (230/290/370lvh). Sie legen Akzente und große Violettflächen darüber. Die Gesamtkomposition wiederholt sich erst nach mehreren Millionen lvh, eine Kachelung ist also nicht sichtbar (AK-6). Trotzdem ist alles fest definiert (AK-5).

Einheit `lvh` (große Viewport-Höhe): Sie ist statisch und ändert sich nicht beim Ein-/Ausfahren der mobilen Adressleiste. Positionen und Größen springen also nicht (AK-16). Die Ebene selbst hängt an der Body-Höhe, nicht am Viewport.

### Alternativen

**Option A (empfohlen): Reine `radial-gradient`-Ebenen, kein `filter`.**
- Von Natur aus unscharf, ohne Blur-Filter. Wird einmal gerastert, kein Repaint beim Scrollen, keine zusätzlichen Compositing-Layer (AK-18).
- Beliebig lange Seiten über `repeat-y` mit unterschiedlichen Perioden, kein JS (AK-15, AK-19).
- Fallback trivial über `@supports` (AK-21).
- Nachteil: Ein echter Mesh-Gradient ist nur angenähert. Der Look ist „weiche Lichtflecken“ statt „verwischte Formen“. Das reicht für AK-2.

**Option B: Absolut positionierte DOM-Blobs (`div` mit `rounded-full` + `blur-3xl`).**
- Klassischer „Blurry Blob“-Look.
- Verworfen: feste Anzahl an Elementen bei offener Seitenhöhe. Entweder bleiben unten Lücken (verletzt AK-4/AK-15), oder man braucht JS zum Messen (verletzt AK-19). Große `filter: blur()`-Flächen sind auf Mobilgeräten teuer (GPU-Speicher, Raster bei Höhenänderung, AK-18). Ohne `filter`-Support erscheinen harte Kreise (AK-21).

## 2. Betroffene Dateien

| Pfad | Aktion | Zweck |
|---|---|---|
| `tailwind.config.ts` | ändern | Farb-Token `surface.1`/`surface.2` (bisherige Basisfarben) ergänzen; `backgroundImage.custom1/custom2` entfernen |
| `app/_styles/globals.css` | ändern | Klasse `.page-background` in `@layer components`: Fallback-Verlauf + Blob-Ebenen in `@supports` |
| `app/_components/PageBackground.tsx` | neu | Dekoratives `div` (Server Component), rendert die Ebene |
| `app/layout.tsx` | ändern | `<PageBackground />` als erstes Kind von `<body>`; `body`: `isolate` ergänzen, `bg-black` → `bg-surface-1` |
| `app/page.tsx` | ändern | `customBg`-Logik entfernen |
| `app/_components/SectionModul.tsx` | ändern | Prop `customBg` entfernen, Klassen sonst unverändert |

Nicht geändert: `Navigation.tsx`, `Header.tsx`, `AppToaster.tsx`, `Form.tsx`, `TextExpander.tsx`, Carousel-/3D-Komponenten, `data/projects.json`, `app/_types/`, `app/_lib/` (vorbehaltlich Owner-Entscheidung zu R-1).

## 3. Komponenten-Design

### `PageBackground` (neu, Server Component)
Kein State, keine Events, keine Browser-APIs, daher kein `"use client"`. Keine Props.

```tsx
export default function PageBackground() {
  return (
    <div
      aria-hidden="true"
      className="page-background pointer-events-none absolute inset-0 -z-10"
    />
  );
}
```

- `absolute inset-0` relativ zu `<body>` (hat `relative`): Höhe = gesamte Dokumenthöhe inklusive Header. Wächst automatisch mit (Carousel, 3D-Toggle, TextExpander, Breakpoints) (AK-15).
- Gradients können die Box nicht verlassen, also kein horizontales Overflow (AK-14). Kein `overflow-hidden` an Inhalts-Wrappern nötig.
- `-z-10` in einem durch `isolate` am `<body>` erzeugten Stacking Context: Malreihenfolge ist Body-Hintergrund, dann Ebene, dann alle Inhalte. Nav (`z-50`) und Toaster (fixed, z 9999) liegen darüber (AK-12, AK-13).

### `layout.tsx`
```tsx
<body className={`${roboto.className} relative isolate flex min-h-screen flex-col bg-surface-1 text-primary-1 antialiased`}>
  <PageBackground />
  <Header />
  …
```
`bg-surface-1` statt `bg-black`: Overscroll-/Rubber-Band-Bereiche (iOS) und der Moment vor dem CSS-Paint zeigen die Basisfarbe statt Schwarz (AK-16). Bisher lag `bg-black` vollständig unter den Section-Hintergründen. Sichtbar wird die Änderung nur beim Overscroll.

### `SectionModul.tsx`
```tsx
type Props = PropsWithChildren;
export default function SectionModul({ children }: Props)
// className="flex flex-col items-center justify-center p-10"  (unverändert minus customBg)
```

### `page.tsx`
`<SectionModul key={index}>` ohne `customBg`. Sonst unverändert.

Datenfluss: keiner. Die Ebene ist rein deklarativ.

## 4. Daten & Typen

- `data/projects.json`: keine Änderung.
- `app/_types/`: keine Änderung. Der Union-Typ `"bg-custom1" | "bg-custom2"` entfällt mit der Prop in `SectionModul`.
- Server Actions: keine.
- `tailwind.config.ts`:
  ```ts
  colors: {
    // …primary, accentGreen, accentPink unverändert
    surface: { 1: 'rgb(14, 15, 34)', 2: 'rgb(47, 20, 82)' },
  },
  // backgroundImage { custom1, custom2 } entfällt komplett
  ```
  Damit werden keine neuen Farben eingeführt. Die bestehenden Basisfarben werden nur von Gradient-Tokens zu Farb-Tokens (AK-8, AK-10).

## 5. Styling / A11y

### Aufbau `.page-background` (`globals.css`, `@layer components`)

Struktur (gekürzt, konkrete Werte siehe Tabelle):
```css
.page-background {
  /* Fallback (AK-21): ruhiger Verlauf in den Basisfarben */
  background-color: theme("colors.surface.1");
  background-image: linear-gradient(to bottom, theme("colors.surface.1"), theme("colors.surface.2"), theme("colors.surface.1"));

  @supports (height: 1lvh) and (color: color-mix(in srgb, red, blue)) {
    background-image:
      radial-gradient(clamp(220px, 45%, 700px) 55lvh at 18% 50%, theme("colors.accentPink.7" / 12%), transparent),
      /* … weitere Ebenen … */;
    background-size: 100% 160lvh, 100% 160lvh, 100% 230lvh, 100% 290lvh, 100% 370lvh;
    background-position: 0 -40lvh, 0 40lvh, 0 -50lvh, 0 55lvh, 0 115lvh;
    background-repeat: repeat-y;
  }
}
```

Warum `@supports` und nicht zwei `background-image`-Deklarationen hintereinander: `background-size`/`-position` würden sonst auch auf den Fallback-Verlauf wirken. Er würde dann alle 160lvh hart wiederholt (Kanten, verletzt AK-21/AK-1). Transparenz über `theme(<token> / <alpha>)`. Falls der Tailwind-4-Compiler den Opacity-Modifier in `theme()` nicht auflöst, nimmt FE `color-mix(in srgb, theme("colors.…") 12%, transparent)`. In beiden Fällen bleibt es beim Token und es entsteht kein Hex-Wert (AK-8). FE prüft das kompilierte CSS.

### Ebenen (Startwerte, Malreihenfolge oben → unten)

Jede Ebene ist eine Ellipse, die **vertikal mittig in ihrer Kachel** sitzt (`at x 50%`). Der Versatz kommt über `background-position-y`. Regel gegen harte Kachelkanten (AK-2): **ry ≤ Kachelhöhe/2 − 10lvh**, damit jede Ellipse vor der Kachelkante vollständig transparent ist.

| # | Rolle | Farbe (Token) | Alpha | Kachel | x | 1. Zentrum | position-y | rx / ry |
|---|---|---|---|---|---|---|---|---|
| R1 | Rhythmus links | `accentPink-7` | 12 % | 160lvh | 18 % | 40lvh | −40lvh | `clamp(220px,45%,700px)` / 55lvh |
| R2 | Rhythmus rechts | `surface-2` | 80 % | 160lvh | 82 % | 120lvh | 40lvh | `clamp(220px,45%,700px)` / 55lvh |
| V1 | Akzent grün | `accentGreen-2` | 6 % | 230lvh | 68 % | 65lvh | −50lvh | `clamp(180px,35%,560px)` / 45lvh |
| V2 | Akzent pink | `accentPink-5` | 8 % | 290lvh | 32 % | 200lvh | 55lvh | `clamp(220px,45%,700px)` / 60lvh |
| V3 | große Violettfläche | `primary-2` | 80 % | 370lvh | 55 % | 300lvh | 115lvh | `clamp(260px,60%,900px)` / 85lvh |
| – | Basis | `surface-1` | 100 % | – | – | – | – | `background-color` |

- R1/R2 ergeben Zentren bei 40, 120, 200, 280 … lvh, also alle 80lvh. **Jedes 100lvh-Fenster enthält mindestens ein Zentrum** (AK-4), unabhängig von der Breite.
- Kachelperioden 160/230/290/370 = 2⁵·5 / 2·5·23 / 2·5·29 / 2·5·37: Die Gesamtperiode liegt bei ca. 3,9 Mio. lvh, es gibt also keine sichtbare Wiederholung (AK-6).
- `accentPink-1/-2` werden bewusst **nicht** als Blob-Farbe verwendet (pinker Text auf pinkem Grund). Grün nur als sehr geringer Anteil (AK-9).
- rx mit `clamp()`: Auf 360 px wirken die Ellipsen annähernd rund, auf 1440 px breiter, aber nie extrem gestreckt (AK-14 „nicht gestaucht“). Blobs dürfen am linken/rechten Rand angeschnitten auslaufen. Das ist die natürliche Viewport-Kante, keine harte Kante innerhalb der Fläche.
- Optional für weicheren Verlauf: Farb-Hint in der Ellipse (`<farbe>, 40%, transparent`). Darf FE ergänzen, wenn die Ellipsen „kegelig“ wirken.
- FE darf Werte feinjustieren, solange die Geometrie-Regel (ry), der 80lvh-Rhythmus und das Helligkeitsbudget eingehalten werden.

### Helligkeitsbudget (AK-9, AK-11)

Bindend ist `accentPink-1` als großer Text (≥ 3:1). Daraus folgt eine Hintergrund-Luminanz **L ≤ 0,046**. Zielbudget mit Reserve: **L ≤ 0,036 im Worst Case**, also wenn alle Ebenenzentren übereinanderliegen (bei der langen Gesamtperiode kommt das irgendwo vor).

Überschlag mit den Startwerten (sRGB-Alpha-Compositing: Basis → V3 → R2 → V1 → V2 → R1, alle mit voller Intensität): ca. `rgb(64, 38, 111)`, L ≈ 0,036. Daraus folgt:
- `text-primary-1` ≈ 9,8:1 (≥ 4,5:1 ✓)
- `text-accentPink-1` groß ≈ 3,4:1 (≥ 3:1 ✓)
- `text-accentGreen-1` ≫ 4,5:1 ✓
- `text-accentPink-1` klein (Form-Zähler im Warnzustand, TextExpander-Hover) ≈ 3,4:1 ✗. Heute im Worst Case ≈ 4,3:1, also auch schon ✗. Siehe R-1.

Komponenten mit eigenem opaken Hintergrund sind unabhängig vom Blob-Hintergrund: Projektkarten `bg-primary-5`, Titel-Spans `bg-primary-2`, Inputs `bg-primary-5`, Toasts `bg-primary-2`, Buttons. Navigation `bg-primary-8` (80 % Deckkraft) + `backdrop-blur-xs` bleibt unverändert lesbar (AK-12).

### Responsive
Keine Breakpoint-spezifischen Klassen nötig. Prozent- und `clamp()`-Werte skalieren horizontal, `lvh` vertikal. Kein `background-attachment: fixed`, kein `will-change`, keine Animation (AK-3, AK-17).

### A11y
- `aria-hidden="true"`, leeres `div`, kein Fokus, kein Inhalt (AK-20).
- `pointer-events-none` (AK-13).
- Keine Bewegung außer normalem Scrollen, daher keine `prefers-reduced-motion`-Logik (AK-17).

## 6. Risiken

- **R-1 (Owner-Entscheidung): Kleine pinke Texte unter 4,5:1.** Der Zeichenzähler in `Form.tsx` (Warnzustand, `text-sm font-bold text-accentPink-1`) und der Hover-Zustand des `TextExpander`-Buttons verfehlen 4,5:1 schon heute (≈ 4,3:1 am hellsten Punkt). Mit Blobs sinkt der Wert im Worst Case auf ≈ 3,4:1. Ein Blob-Budget, das 4,5:1 für kleines Pink einhält (L ≤ 0,014), ist dunkler als der heutige Bestand. Das ginge nur ohne sichtbare Blobs und widerspricht damit AK-2/AK-4. Optionen:
  a) **Empfehlung:** Als bekannte Einschränkung dokumentieren und im geplanten Folge-Feature `refactor-contact-form` beheben (z. B. Warnzustand nicht nur über Farbe, größere/hellere Schrift). Der Hover-Zustand des TextExpanders ist ein transienter Zustand.
  b) Im Rahmen dieses Features minimal anpassen (Ausnahme laut Out-of-Scope „zwingend nötige Anpassungen“), z. B. Zähler im Warnzustand mit `text-accentPink-1` auf `bg-primary-2`-Hintergrund-Span. Das braucht einen zusätzlichen Task.
- **R-2: Tailwind-4-`theme()` mit Opacity-Modifier.** Wird `theme("colors.x" / 12%)` nicht aufgelöst, ist der Build ggf. grün, aber die Deklaration ungültig. Dann greift nur der Fallback. Abhilfe: `color-mix()`-Schreibweise (s. o.). FE prüft das kompilierte CSS im Browser.
- **R-3: `@supports` ohne `lvh`/`color-mix`** (Safari < 16.2, Chrome < 111): Dort ist nur der ruhige Fallback-Verlauf sichtbar. Gewollt laut AK-21, aber AK-4 gilt dort nicht.
- **R-4: Subjektive AKs.** AK-2, AK-6 und AK-9 („erkennbar“, „dezent“) lassen sich nur visuell prüfen. Die Startwerte sind bewusst konservativ (dunkel). Wirkt das Ergebnis dem Owner zu zurückhaltend, kann man die Alphas nur innerhalb des Helligkeitsbudgets erhöhen, sonst bricht AK-11.
- **R-5: Performance auf sehr langen Seiten.** Eine große Fläche mit 5 Gradient-Ebenen wird bei Höhenänderung (3D-Toggle) neu gerastert. Das ist einmalig und unkritisch, muss aber mit 4x-CPU-Throttling geprüft werden (AK-18). Für den Vergleich nach AK-18 braucht es eine **Lighthouse-Baseline vor der Änderung** (T-1).
- **R-6: Overscroll-Farbe** wechselt durch `bg-surface-1` von Schwarz zu Dunkelblau. Das ist eine kleine sichtbare Änderung außerhalb des Inhalts. Falls unerwünscht, `bg-black` behalten. Dann ist beim iOS-Rubber-Band ein schwarzer Rand sichtbar.
- **R-7: `globals.css` statt Utility-Klassen.** Die Konvention verlangt „ausschließlich Tailwind“. Mehrzeilige, mehrlagige Gradients als Arbitrary Value im TSX wären unlesbar und könnten kein `@supports`-Fallback abbilden. Die Lösung folgt dem bestehenden `.spinner`-Muster (`@layer components` + `theme()`) und bleibt so innerhalb der Token-Regel.
- **Nicht abgedeckt:** Echte Mesh-Gradient-Formen (nicht-elliptisch), Animation (Out of Scope), Light-Mode.

## 7. Tasks

Jeder Task endet mit grünem Quality Gate (`npm run typecheck && npm run lint && npm run build`, AK-23) und `npx prettier --write` auf den geänderten Dateien.

- [x] **T-1: Baseline + Farb-Token.** Lighthouse-Performance (Mobile) und Transfergröße auf dem aktuellen Stand messen und Werte im PR-Text notieren. In `tailwind.config.ts` `colors.surface.1/2` ergänzen; `custom1/2` bleiben vorerst bestehen, damit der Build grün bleibt. (AK-8, AK-18/AK-19 Baseline, AK-23)
- [x] **T-2: Hintergrund-CSS.** In `globals.css` die Klasse `.page-background` mit Fallback-Verlauf und `@supports`-Block mit den 5 Ebenen laut Tabelle anlegen. Im kompilierten CSS prüfen, dass die Token-Farben mit Alpha korrekt aufgelöst werden (R-2). Die Klasse ist noch ungenutzt. (AK-2, AK-3, AK-4, AK-5, AK-6, AK-8, AK-9, AK-17, AK-19, AK-21, AK-23)
- [x] **T-3: `PageBackground` + Layout.** `app/_components/PageBackground.tsx` anlegen. In `layout.tsx` als erstes Kind von `<body>` einbinden, `isolate` ergänzen, `bg-black` → `bg-surface-1`. Die Sections decken die Ebene noch ab, die Optik bleibt also unverändert. Prüfen: Ebene liegt hinter Nav/Toaster, ist im Accessibility-Tree nicht sichtbar und fängt keine Klicks ab. (AK-12, AK-13, AK-15, AK-16, AK-20, AK-23)
- [x] **T-4: Section-Hintergründe entfernen.** `customBg` aus `page.tsx` und `SectionModul.tsx` entfernen. `backgroundImage.custom1/custom2` aus `tailwind.config.ts` löschen. Per Suche bestätigen, dass `custom1`/`custom2` in `app/` nicht mehr vorkommen. Section-Abstände unverändert (`p-10`). (AK-1, AK-7, AK-10, AK-22, AK-23)
- **T-5: Verifikation und Feinjustierung.** Bei 360/768/1440 px Breite durchscrollen, auch mit geöffnetem 3D-Bereich, ausgeklapptem TextExpander und sichtbarem Toast. Prüfen: keine harten Kanten, in jedem 100vh-Schritt ein Farbbereichswechsel, Nachbarn unterschiedlich, kein horizontaler Scrollbalken, keine Lücken oben/unten. Kontrast an den hellsten Stellen per DevTools messen (`primary-1` ≥ 4,5:1, `accentPink-1` groß ≥ 3:1). Mobile Adressleiste testen (DevTools Device Mode bzw. echtes Gerät). 4x-CPU-Throttling, Lighthouse Mobile gegen Baseline (≤ −5 Punkte), Transferzuwachs ≤ 50 KB. Fallback per DevTools prüfen (`@supports`-Block deaktivieren). Bei Bedarf Alphas/Positionen innerhalb des Budgets justieren. (AK-1, AK-2, AK-4, AK-6, AK-9, AK-11, AK-14, AK-15, AK-16, AK-18, AK-19, AK-21, AK-22, AK-23)
- **T-6 (nur bei Owner-Entscheidung R-1 b):** Minimale Kontrast-Anpassung des Zeichenzählers im Warnzustand in `Form.tsx`. (AK-11)

Commit-Vorschläge (der Owner committet selbst):
- T-1: `Chore: Farb-Token surface für Basisfarben` – `tailwind.config.ts`
- T-2: `Feat: CSS für geblurten Seitenhintergrund` – `app/_styles/globals.css`
- T-3: `Feat: PageBackground im Layout einbinden` – `app/_components/PageBackground.tsx`, `app/layout.tsx`
- T-4: `Refactor: Alternierende Section-Hintergründe entfernen` – `app/page.tsx`, `app/_components/SectionModul.tsx`, `tailwind.config.ts`
- T-5: ggf. `Fix: Blob-Werte feinjustiert` – `app/_styles/globals.css`

## 8. Traceability

| AK | Tasks |
|---|---|
| AK-1 | T-4, T-5 |
| AK-2 | T-2, T-5 |
| AK-3 | T-2, T-3 |
| AK-4 | T-2, T-5 |
| AK-5 | T-2 |
| AK-6 | T-2, T-5 |
| AK-7 | T-4 |
| AK-8 | T-1, T-2 |
| AK-9 | T-2, T-5 |
| AK-10 | T-4 |
| AK-11 | T-5 (T-6 bei R-1 b) |
| AK-12 | T-3 |
| AK-13 | T-3 |
| AK-14 | T-5 |
| AK-15 | T-3, T-5 |
| AK-16 | T-3, T-5 |
| AK-17 | T-2 |
| AK-18 | T-1, T-5 |
| AK-19 | T-1, T-2, T-5 |
| AK-20 | T-3 |
| AK-21 | T-2, T-5 |
| AK-22 | T-4, T-5 |
| AK-23 | T-1 bis T-5 |

## Entscheidungen des Owners

1. **Kleiner pinker Text:** Variante a. Als bekannte Einschränkung festhalten, Behebung im Folge-Feature `refactor-contact-form`. Kein T-6.
2. **Overscroll-Farbe:** Dunkelblau (`bg-surface-1`) statt Schwarz ist in Ordnung.
3. **Styling in `globals.css`:** Ausnahme von "ausschließlich Tailwind" für `.page-background` ist in Ordnung.

## Abweichungen

- T-1: Lighthouse-Baseline und Transfergröße konnten vom FE-Agent nicht gemessen werden (kein Browser). Der Owner misst vor dem Merge (Stand `main` vs. Branch).
- T-1/T-4: `npx prettier --write` hat `tailwind.config.ts` komplett von einfachen auf doppelte Anführungszeichen umformatiert (Projektkonvention). Der Diff ist daher größer als die inhaltliche Änderung.
- T-2: Transparenz über `color-mix(in srgb, theme("colors.x") N%, transparent)` statt `theme(... / N%)` (im Design als Alternative vorgesehen). Kompiliertes CSS geprüft, Farben werden zu Token-Hexwerten mit Alpha aufgelöst.
- T-5 (Verifikation im Browser) ist offen und liegt beim Owner.
