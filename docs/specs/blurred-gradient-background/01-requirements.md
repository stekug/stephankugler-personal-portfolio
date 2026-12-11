# Requirements: Geblurter Gradient-Hintergrund

## 1. Ziel

Der harte, sich wiederholende Wechsel der Section-Hintergründe (`bg-custom1` / `bg-custom2`) wird durch einen durchgehenden, weichen, geblurten Gesamthintergrund ersetzt. Der Hintergrund scrollt mit der Seite und wechselt dabei immer wieder an verschiedenen Stellen weich seine Farbbereiche (unscharfe Blobs / Mesh-Gradient). Er ist bewusst nicht ein einziger großer Verlauf und nicht zufällig, sondern eine feste, über die Seitenhöhe verteilte Komposition. Die bestehende Farbwelt (dunkles Violett/Blau, Akzente Grün/Pink) bleibt erhalten.

## 2. Ist-Zustand

- `app/page.tsx` – rendert 5 Sections (`ProfileLogo`, `ProfileText`, `Work`, `Work3D`, `Form`) jeweils in `SectionModul`; `customBg` wechselt je Index zwischen `"bg-custom1"` und `"bg-custom2"`.
- `app/_components/SectionModul.tsx` – `<section>` mit `p-10`, zentriert, setzt `customBg` als Klasse; Prop-Typ ist auf die beiden Klassennamen beschränkt.
- `tailwind.config.ts` – `backgroundImage.custom1` = `linear-gradient(0.36turn, rgb(14,15,34), rgb(47,20,82))`, `custom2` = gespiegelt (`-0.36turn`). Farb-Tokens `primary-*`, `accentGreen-*`, `accentPink-*`.
- `app/layout.tsx` – `<body>` mit `bg-black text-primary-1`, `relative flex min-h-screen flex-col`; enthält `Header` und `<main>`.
- `app/_components/Navigation.tsx` – fixierte Nav mit `bg-primary-8` und `backdrop-blur-xs` (liegt über dem Hintergrund).
- `app/_styles/globals.css` – globale Styles, Tailwind mit `@config`.

Folge: An jeder Section-Grenze entsteht eine sichtbare, harte Kante, da der Gradient umkehrt. Innerhalb jeder Section ist nur ein einfacher linearer Verlauf sichtbar.

## 3. User Stories

- Als Besucher möchte ich beim Scrollen einen ruhigen, durchgehenden Hintergrund ohne harte Kanten sehen, damit die Seite hochwertiger und weniger repetitiv wirkt.
- Als Besucher möchte ich, dass sich beim Weiterscrollen die Farbbereiche des Hintergrunds immer wieder an anderen Stellen weich verändern, damit die Seite lebendig wirkt und nicht wie ein einzelner großer Verlauf aussieht.
- Als Besucher möchte ich, dass Text und Interaktionselemente (Navigation, Carousel, 3D-Projekte, Formular) trotz des neuen Hintergrunds an jeder Scroll-Position gut lesbar und bedienbar bleiben.
- Als Besucher mit Bewegungs- oder Performance-Einschränkungen möchte ich keine Animationen und kein Ruckeln beim Scrollen erleben, auch auf Mobilgeräten.
- Als Owner möchte ich, dass die bestehende Farbwelt erkennbar bleibt, damit das Gesamtbild konsistent ist.

## 4. Akzeptanzkriterien

Hintergrund und Komposition
- AK-1: Zwischen den fünf Sections ist keine harte Hintergrund-Kante sichtbar; der Hintergrund wirkt über die gesamte Seitenhöhe (Oberkante bis Seitenende) als eine zusammenhängende Fläche.
- AK-2: Der Hintergrund besteht aus mehreren weich ineinander verlaufenden, unscharfen Farbflächen (Blobs/Mesh-Gradient) ohne erkennbare scharfe Konturen.
- AK-3: Der Hintergrund ist über die gesamte Seitenhöhe verteilt und scrollt mit dem Inhalt mit (nicht viewport-fixiert). Beim Scrollen wandern die Farbbereiche sichtbar durchs Bild.
- AK-4: Die Seite ist in Scroll-Schritte von je einer Viewport-Höhe (100vh) von oben nach unten geteilt. In jedem dieser Abschnitte ist mindestens ein erkennbarer Farbbereichs-Wechsel (Blob-Zentrum oder deutlicher Farbübergang) sichtbar; kein Abschnitt zeigt nur einen einfachen linearen Verlauf oder eine einfarbige Fläche. Geprüft bei 360 px, 768 px und 1440 px Breite.
- AK-5: Die Komposition ist deterministisch (fest definiert, nicht zufällig): Nach jedem Reload und in jedem Browser sind Position und Farbe der Blobs identisch.
- AK-6: Zwei aufeinanderfolgende Viewport-Abschnitte (AK-4) unterscheiden sich erkennbar in Anordnung bzw. Farbschwerpunkt; es gibt keine sichtbare, offensichtlich kachelartige Wiederholung desselben Musters.
- AK-7: Die Komposition ist an keine Section-Grenze gekoppelt: An den Section-Grenzen ist kein Wechsel des Hintergrunds erkennbar (siehe AK-1).
- AK-8: Verwendet werden ausschließlich die bestehenden Farben (Basis `rgb(14,15,34)` / `rgb(47,20,82)` sowie Token-Farben `primary-*`, `accentGreen-*`, `accentPink-*`). Es werden keine neuen Hex-/RGB-Farben ohne Token eingeführt.
- AK-9: Der dunkle Gesamteindruck bleibt erhalten; Akzentfarben (Grün/Pink) erscheinen nur dezent (keine großflächig gesättigten Flächen).
- AK-10: Die alternierenden Klassen `bg-custom1`/`bg-custom2` werden nicht mehr auf den Sections verwendet; `SectionModul` und `page.tsx` benötigen keine alternierende Hintergrund-Prop mehr. Nicht mehr genutzte Tokens/Props sind entfernt (keine toten Code-Reste).

Lesbarkeit und Kontrast
- AK-11: Fließtext und Überschriften (`text-primary-1` o.ä.) erreichen an jeder Stelle der Seite, auch an den hellsten Blob-Zentren, ein Kontrastverhältnis von mindestens 4,5:1 (große Texte mindestens 3:1) gegenüber dem darunterliegenden Hintergrund.
- AK-12: Die fixierte Navigation (`bg-primary-8`, `backdrop-blur`) bleibt unverändert lesbar und liegt über dem Hintergrund, auch wenn darunter ein Blob durchscrollt.
- AK-13: Der Hintergrund fängt keine Klicks/Fokus ab (`pointer-events` nicht blockierend) und liegt hinter allen Inhalten (Sections, Swiper, 3D, Formular, Toaster).

Responsive und Seitenhöhe
- AK-14: Bei 360 px, 768 px und 1440 px Breite gibt es keinen horizontalen Scrollbalken, die Verläufe sind weder abgeschnitten noch gestaucht, und AK-4 gilt in jeder dieser Breiten.
- AK-15: Der Hintergrund deckt die gesamte Seitenhöhe lückenlos ab, auch wenn sich die Seitenhöhe durch Breakpoints, Carousel-Inhalte, Fehlermeldungen/Toasts im Formular oder geladene 3D-Inhalte ändert. Am Seitenanfang und -ende sind keine Lücken oder abgeschnittenen Bereiche sichtbar (Prüfung bei 360 px und 1440 px).
- AK-16: Auf Mobilgeräten (Adressleiste ein-/ausfahrend, Viewport-Höhe ändert sich) springt oder flackert der Hintergrund nicht, da er mit dem Inhalt scrollt; es entstehen keine sichtbaren Lücken.

Performance und Bewegung
- AK-17: Der Hintergrund ist statisch (keine Animation, keine scroll-gesteuerte Animation, kein Parallax); er bewegt sich ausschließlich durch normales Scrollen mit dem Inhalt. Es ist keine `prefers-reduced-motion`-Sonderlogik nötig.
- AK-18: Auch bei der vollen Seitenhöhe bleiben Scrollen und Interaktion (Swiper, 3D-Bereich) auf Desktop und einem Mittelklasse-Mobilgerät (oder Chrome-DevTools-Throttling 4x CPU) flüssig und ohne sichtbare Repaint-Ruckler; Lighthouse-Performance (Mobile) verschlechtert sich gegenüber dem Stand vor der Änderung um höchstens 5 Punkte.
- AK-19: Der Hintergrund funktioniert rein über CSS ohne JavaScript-Abhängigkeit für die Darstellung und ohne neue Dependencies. Es werden keine großen Bilddateien nachgeladen, die den Seitenaufbau spürbar verlangsamen (Gesamtzuwachs Transfergröße höchstens 50 KB).

A11y und Fehlerfälle
- AK-20: Der Hintergrund ist rein dekorativ und für Screenreader nicht erreichbar (`aria-hidden` bzw. kein Inhalt/Alt-Text nötig).
- AK-21: In Browsern ohne Unterstützung für einzelne Effekte (z.B. `filter: blur`) bleibt als Fallback ein ruhiger dunkler Verlauf in den bestehenden Farben sichtbar, und alle Inhalte bleiben lesbar.
- AK-22: Funktionalität und Layout der Inhalte (Abstände, Reihenfolge, Section-Höhen) bleiben unverändert.

Quality Gate
- AK-23: `npm run typecheck && npm run lint && npm run build` laufen fehlerfrei.

## 5. Nicht-Ziele / Out of Scope

- Keine Änderung der Farbpalette, Typografie oder Inhalte.
- Kein Light-Mode / Theme-Switch.
- Keine Animation des Hintergrunds (kein Driften, kein Pulsieren) und keine interaktiven Effekte (Maus-Parallax, Scroll-gesteuerte Animation/Parallax, Canvas/WebGL-Hintergründe). Eine Animation kann als Folge-Feature separat spezifiziert werden.
- Kein viewport-fixierter Hintergrund und keine einheitliche, globale Einzelkomposition (vom Owner verworfen, siehe Entscheidung 2).
- Keine zufällige (Laufzeit-)Generierung der Blobs.
- Keine pro Section individuell gestalteten Hintergründe, die an Section-Grenzen wechseln.
- Keine Änderungen an Navigation, Header, Carousel, 3D-Komponenten oder Formularlogik (außer zwingend nötige Anpassungen für Lesbarkeit, falls AK-11 sonst verletzt wäre).
- Keine neuen Dependencies.
- Kein Redesign der Section-Abstände oder -Layouts.

## 6. Offene Fragen

Keine. Die bisherigen Fragen 1 bis 3 (fixiert vs. scrollend, statisch vs. animiert, einheitlich vs. wechselnd) sind durch die Entscheidungen 1 und 2 des Owners beantwortet (siehe Abschnitt 7). Details wie Anzahl, Größe und genaue Position der Blobs sind Design-Entscheidungen für den Architect, solange AK-4 bis AK-7 erfüllt sind.

## 7. Entscheidungen

Vom Owner entschieden:

1. **Animation:** Statisch, keine Animation (Empfehlung übernommen).
2. **Scrollverhalten / Komposition (revidiert):** Der Hintergrund soll sich beim Weiterscrollen immer wieder an verschiedenen Stellen blurry ändern. Er muss nicht zufällig sein, soll aber nicht einfach ein großer Verlauf sein. Die Blobs sind also über die Seitenhöhe verteilt und scrollen mit; verschiedene Farbbereiche wandern beim Scrollen durchs Bild, weiche Übergänge, keine harten Kanten. Die ursprüngliche Empfehlung (fixiert, einheitlich) wurde vom Owner verworfen.

**Freigabe Gate 1:** Ausstehend, da die Requirements (Akzeptanzkriterien) nach der geänderten Entscheidung 2 angepasst werden müssen.
