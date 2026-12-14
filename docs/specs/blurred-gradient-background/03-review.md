# Review: Geblurter Gradient-Hintergrund

Branch: `feat/blurred-gradient-bg`. Hinweis zum Umfang: `git diff main...HEAD` enthält nur die Spec-Dokumente (2 Docs-Commits). Die Implementierung liegt, wie in CLAUDE.md vorgesehen, uncommittet im Arbeitsbaum. Geprüft wurde deshalb `git diff` plus die neue Datei `app/_components/PageBackground.tsx`.

## Urteil

**APPROVED**

Alle im Code prüfbaren AKs sind erfüllt, und die Umsetzung folgt dem Design. Es gibt keine Blocker. Die visuellen und Performance-AKs (T-5) muss der Owner im Browser prüfen (siehe unten).

## Quality Gate

`npm run typecheck && npm run lint && npm run build` läuft fehlerfrei:

```
> tsc --noEmit
> eslint .
> next build
▲ Next.js 16.4.6 (Turbopack)
✓ Compiled successfully in 1882ms
  Finished TypeScript in 1549ms ...
✓ Generating static pages using 4 workers (3/3) in 563ms
Route (app)
┌ ○ /
└ ○ /_not-found
○  (Static)  prerendered as static content
```

Zusätzlich geprüft:
- `npx prettier --check` auf alle geänderten Dateien: "All matched files use Prettier code style!"
- `grep custom1|custom2|customBg` in `app/` und `tailwind.config.ts`: keine Treffer
- `console.log` in `app/`: keine Treffer

Das kompilierte CSS (`.next/static/chunks/*.css`) löst alle Farben zu Token-Hexwerten mit Alpha auf, z. B. `#8339e61f` (accentPink-7, 12 %) und `#2f1452cc` (surface-2, 80 %). Der `@supports`-Block bleibt erhalten. R-2 ist damit erledigt.

## Akzeptanzkriterien

| AK | Status | Beleg |
|---|---|---|
| AK-1 | erfüllt (Code) / visuell offen | Section-Hintergründe entfernt (`app/_components/SectionModul.tsx:5`). Es gibt nur noch eine durchgehende Ebene (`app/layout.tsx:24`) |
| AK-2 | erfüllt (Code) / visuell offen | 5 `radial-gradient`-Ebenen von Farbe nach `transparent` (`app/_styles/globals.css:49-89`). Geometrie-Regel ry ≤ Kachel/2 − 10lvh ist bei allen Ebenen eingehalten (55/55/45/60/85 gegen 70/70/105/135/175) |
| AK-3 | erfüllt | `absolute inset-0` relativ zu `body`, kein `background-attachment: fixed` (`app/_components/PageBackground.tsx:5`, `app/_styles/globals.css:40-90`) |
| AK-4 | erfüllt (Konstruktion) / visuell offen | R1/R2 mit 160lvh-Kachel und Versatz −40/+40lvh ergeben alle 80lvh ein Zentrum (`app/_styles/globals.css:75-87`) |
| AK-5 | erfüllt | Feste CSS-Werte, kein JS, keine Zufallswerte |
| AK-6 | erfüllt (Konstruktion) / visuell offen | Perioden 160/230/290/370lvh, R1/R2 wechseln zwischen links (18 %) und rechts (82 %) |
| AK-7 | erfüllt | Ebene hängt an `body`, nicht an Sections (`app/layout.tsx:24`) |
| AK-8 | erfüllt | Nur Tokens über `theme()`. `surface.1/2` übernehmen die bisherigen Basisfarben (`tailwind.config.ts:37-40`) |
| AK-9 | nicht prüfbar (visuell) | Alphas wie im Design (Grün 6 %, Pink 8–12 %) |
| AK-10 | erfüllt | Prop und Union-Typ entfernt (`app/_components/SectionModul.tsx:3`, `app/page.tsx:16`), `backgroundImage.custom1/2` aus `tailwind.config.ts` gelöscht, grep ohne Treffer |
| AK-11 | nicht prüfbar (Browser) | Rechnerisches Budget laut Design eingehalten. Kleiner pinker Text liegt unter 4,5:1. Das ist eine bekannte Einschränkung (Owner-Entscheidung 1 in `02-design.md`, Folge-Feature `refactor-contact-form`) |
| AK-12 | erfüllt (Code) | `isolate` am Body plus `-z-10` an der Ebene. Die Nav (`z-50`) liegt darüber (`app/layout.tsx:22`) |
| AK-13 | erfüllt | `pointer-events-none`, `-z-10` (`app/_components/PageBackground.tsx:5`) |
| AK-14 | nicht prüfbar (Browser) | Gradients bleiben innerhalb der Box, `clamp()` für rx |
| AK-15 | erfüllt (Code) / visuell offen | `inset-0` am `relative`-Body wächst mit der Seitenhöhe, `repeat-y` setzt sich unbegrenzt fort |
| AK-16 | erfüllt (Code) / Gerätetest offen | Nur `lvh`-Einheiten, kein Viewport-Fixing |
| AK-17 | erfüllt | Keine Animation, keine Transition, kein `will-change` |
| AK-18 | nicht prüfbar | Lighthouse-Baseline fehlt (siehe Abweichungen in `02-design.md`). Der Owner misst |
| AK-19 | erfüllt (Code) / Messung offen | Reines CSS, keine neue Dependency, keine Bilder. Der Zuwachs ist wenige hundert Byte CSS |
| AK-20 | erfüllt | `aria-hidden="true"`, leeres `div` (`app/_components/PageBackground.tsx:4`) |
| AK-21 | erfüllt (Code) / visuell offen | Fallback-`linear-gradient` außerhalb des `@supports`-Blocks (`app/_styles/globals.css:41-47`) |
| AK-22 | erfüllt (Code) | `p-10` und die Section-Klassen sind unverändert. Das absolute Kind im Flex-Body liegt außerhalb des Flows |
| AK-23 | erfüllt | Quality Gate grün (siehe oben) |

## Abgleich mit dem Design

- T-1 bis T-4 sind vollständig umgesetzt, die Dateiliste entspricht Abschnitt 2 des Designs.
- Dokumentierte, begründete Abweichungen:
  - `color-mix()` statt `theme(... / N%)` (im Design als Alternative vorgesehen)
  - Prettier-Umformatierung von `tailwind.config.ts`
  - Fehlende Lighthouse-Baseline
- `SectionModul` nutzt `PropsWithChildren` direkt statt eines Alias `type Props`. Das ist gleichwertig.
- Kein Scope Creep. `Navigation`, `Form`, `TextExpander` und die anderen Komponenten sind unverändert.

## Findings

- **F-1 (nit)** `app/_styles/globals.css:49`: Die Bedingung `(color: color-mix(in srgb, red, blue))` ist im ausgelieferten CSS nicht mehr nötig. Der Build löst alle `color-mix()`-Aufrufe zu 8-stelligen Hexwerten auf (geprüft im kompilierten CSS). Die Bedingung schließt deshalb Browser mit `lvh`-, aber ohne `color-mix`-Support unnötig vom Blob-Look aus (z. B. Safari 15.4 bis 16.1). Vorschlag: `@supports (height: 1lvh)` allein verwenden. Optional, die Auswirkung ist nur gering.

## Manuell zu prüfen (T-5, Owner)

- Bei 360/768/1440 px durchscrollen, auch mit aufgeklapptem 3D-Bereich, ausgeklapptem TextExpander und sichtbarem Toast:
  - keine harten Kanten und keine Kachelkanten
  - in jedem 100vh-Schritt ein Farbwechsel, benachbarte Viewports unterschiedlich
  - kein horizontaler Scrollbalken
  - keine Lücken am Seitenanfang und -ende
- Gesamteindruck: dunkel genug und Akzente dezent (AK-9)?
- Kontrast an den hellsten Stellen per DevTools: `text-primary-1` ≥ 4,5:1, große `text-accentPink-1` ≥ 3:1.
- Die Nav (`bg-primary-8` + Blur) ist über durchscrollenden Blobs lesbar. Der Toaster liegt über der Ebene. Klicks auf Swiper, 3D und Formular funktionieren.
- Mobile Adressleiste (Device Mode bzw. echtes Gerät): kein Springen. Overscroll zeigt Dunkelblau.
- Fallback: den `@supports`-Block in DevTools deaktivieren. Dann bleibt ein ruhiger Verlauf und alles ist lesbar.
- 4x-CPU-Throttling beim Scrollen und beim 3D-Toggle. Lighthouse Mobile `main` gegen Branch (≤ −5 Punkte), Transferzuwachs ≤ 50 KB.
