# Design: Projektdaten und Carousel bereinigen

Basis: `01-requirements.md` (freigegeben, inkl. Entscheidungen 1–3).

## 1. Ansatz

Reine Bereinigung ohne neue Komponenten:

1. **Daten:** In `data/projects.json` werden id 3 und id 5 entfernt. EFTA (id 4) bekommt einen getrimmten Titel, `tech: "Cinema 4D, Unreal Engine"` und `image: null`. Die vorhandenen IDs bleiben, wie sie sind (`"1"`, `"2"`, `"4"`). Sie werden nicht neu nummeriert, weil sie nur als React-`key` dienen.
2. **Typ:** `Project.image` wird zu `string | null`. Das ist **zwingend**, nicht nur Kosmetik. Mit `resolveJsonModule` leitet TypeScript den Elementtyp von `projects.json` als Union der Objekt-Literale ab. Sobald ein Eintrag `image: null` hat, enthält die Union ein Mitglied mit `image: null`. Weder `projects.filter(...)` in `ProjektCarousel.tsx` noch in `Projects3D.tsx` engt den Typ ein, weil es kein Type-Predicate gibt. Beide übergeben die Elemente deshalb an Props vom Typ `Project`. Bliebe `image: string`, würde `npm run typecheck` in beiden Dateien fehlschlagen.
3. **Komponente:** `Project.tsx` (Code-Karte) rendert `next/image` mit `src={image}`. `src` akzeptiert kein `null`. Deshalb wird das Bild nur bei gesetztem `image` gerendert (`{image && <Image … />}`). `Project3D.tsx` nutzt `image` gar nicht (destrukturiert nur `title, subtitle, description, video`) und muss nicht angepasst werden. Die Entscheidung 2 („Feld auf `null`“) ist damit ohne sichtbare Änderung umsetzbar.
4. **Carousel:** Die Props `onSlideChange` und `onSwiper` in `ProjektCarousel.tsx` fallen ersatzlos weg. Sie haben nur geloggt, also ändert sich am Verhalten nichts.

Echte Alternativen gibt es nur beim Typ:

- **Option A (empfohlen):** Den gemeinsamen Typ auf `image: string | null` erweitern und das Bild in `Project.tsx` bedingt rendern. Das ist minimal, ehrlich zu den Daten und robust für künftige Einträge ohne Bild.
- **Option B:** `image` bei EFTA weglassen oder auf `""` setzen und den Typ unverändert lassen. Bei einem weggelassenen Feld scheitert der Typecheck trotzdem (`image?: undefined` im Union-Mitglied). `""` widerspricht Entscheidung 2 und würde bei einer Code-Karte einen Laufzeitfehler in `next/image` erzeugen. Verworfen.

## 2. Betroffene Dateien

| Pfad                                                                               | neu/ändern/löschen | Zweck                                                                                                                                     |
| ---------------------------------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `data/projects.json`                                                               | ändern             | id 3 und 5 entfernen. EFTA: Titel trimmen, `tech` = "Cinema 4D, Unreal Engine", `image` = `null`                                          |
| `app/_types/Projext.ts`                                                            | ändern             | `image: string \| null`                                                                                                                   |
| `app/_components/Project.tsx`                                                      | ändern             | `<Image>` nur rendern, wenn `image` gesetzt ist                                                                                           |
| `app/_components/ProjektCarousel.tsx`                                              | ändern             | `onSlideChange`- und `onSwiper`-Props mit `console.log` entfernen. Optional `A11y`-Modul ergänzen, siehe Risiko R-1 bzw. T-4              |
| `public/projects/*`                                                                | unverändert        | `mealove.png` und `thewildoasiswebsite.png` werden weiter von id 1/2 genutzt. Es gibt keine verwaisten Dateien, also wird nichts gelöscht |
| `app/_components/Project3D.tsx`, `Projects3D.tsx`, `Work3D.tsx`, `IframeVideo.tsx` | unverändert        | `image` wird dort nicht verwendet. Der Filter auf `type === "3d"` liefert danach automatisch nur EFTA                                     |

Der Dateiname `Projext.ts` (Tippfehler) bleibt bewusst unverändert. Eine Umbenennung ist Out of Scope.

## 3. Komponenten-Design

Es gibt keine neuen Komponenten und keine Änderung an Server-/Client-Grenzen.

- `ProjektCarousel` bleibt Client Component (Swiper braucht Browser-APIs und Events). Nach der Änderung:
  ```tsx
  <Swiper
    modules={[Navigation, Pagination]}   // ggf. + A11y, siehe T-4
    spaceBetween={0}
    slidesPerView={1}
    navigation={true}
    pagination={{ clickable: true, el: ".swiper-custom-pagination" }}
  >
  ```
- `Project` bleibt Server Component (Props-Signatur unverändert):
  ```ts
  interface Props {
    project: Project;
  } // Project.image: string | null
  ```
  Darstellung: `{image && <Image src={image} … />}`. Alle übrigen Attribute (`width`, `height`, `alt`, `quality`, `className`) bleiben gleich.
- `Project3D` und `Projects3D` bleiben unverändert (Server Components).

Datenfluss: `projects.json` → statischer Import → `filter(type)` → Props. Daran ändert sich nichts.

## 4. Daten & Typen

**`data/projects.json` (Sollzustand, 3 Einträge):**

| id  | title                                                              | type | tech                       | github      | image                               | video       |
| --- | ------------------------------------------------------------------ | ---- | -------------------------- | ----------- | ----------------------------------- | ----------- |
| "1" | Mealove                                                            | code | unverändert                | unverändert | `/projects/mealove.png`             | null        |
| "2" | The Wild Oasis                                                     | code | unverändert                | unverändert | `/projects/thewildoasiswebsite.png` | null        |
| "4" | `EFTA - Flight School Training Academy` (ohne Leerzeichen am Ende) | 3d   | `Cinema 4D, Unreal Engine` | null        | `null`                              | unverändert |

`subtitle` und `description` von EFTA bleiben unverändert (keine inhaltlichen Umschreibungen, siehe Non-Goals).

**`app/_types/Projext.ts`:**

```ts
image: string | null;
```

Die übrigen Felder bleiben unverändert. Eine stärkere Typisierung, z. B. `type: "code" | "3d"` oder eine Validierung des JSON, ist Out of Scope.

Server Actions sind nicht betroffen.

## 5. Styling/A11y

- Keine neuen Klassen oder Tokens. Bestehende Klassen in `Project.tsx` bleiben unverändert, die Swiper-Overrides in `globals.css` ebenfalls.
- Bei `image === null` entfällt das Bild ersatzlos, aber nur bei Code-Karten. Die Code-Projekte haben beide ein Bild, der Fall tritt dort heute also nicht auf. Ein leerer Platzhalter ist nicht nötig.
- Mit 2 Slides (AK-10): Swiper ohne `loop` deaktiviert auf Slide 1 den Prev-Pfeil und auf Slide 2 den Next-Pfeil (Klasse `swiper-button-disabled`). Die Pagination zeigt 2 Bullets. Erwartet werden weder leere Slides noch ein Layout-Bruch. Das wird manuell bei 375 px, 768 px und 1280 px geprüft.
- Tastatur (AK-9): siehe R-1. Swiper 11 rendert Pfeile und Bullets als `div`/`span` ohne `tabindex`. Fokussierbar und per Enter/Space bedienbar werden sie erst mit dem `A11y`-Modul aus `swiper/modules`. Es ist im installierten Paket `swiper` enthalten, also **keine neue Dependency**. Dabei bekommen die Elemente zusätzlich `role="button"` und `aria-label`.

## 6. Risiken

- **R-1 (Konflikt mit AK-9, Owner-Entscheidung):** AK-9 fordert gleichzeitig „Verhalten bleibt unverändert“ und „funktioniert per Maus und Tastatur“. Im Bestand ist nur `Navigation` und `Pagination` eingebunden, kein `A11y`. Nach Code-Analyse sind Pfeile und Bullets damit sehr wahrscheinlich **heute schon nicht** per Tastatur erreichbar. Beides zugleich lässt sich dann nicht erfüllen. Vorschlag: In T-4 wird die Tastaturbedienung im Browser geprüft. Fehlt sie, wird `A11y` in `modules` ergänzt. Das ist eine kleine Änderung ohne optische Auswirkung und ohne neue Dependency, aber eine Verhaltenserweiterung. Alternative: AK-9 auf „unverändert per Maus“ beschränken und die Tastaturbedienung als eigenes Feature behandeln. **Der Owner entscheidet.**
- **R-2:** `tech` von EFTA wird in `Project3D` nicht angezeigt. AK-6 ist damit reine Datenhygiene ohne sichtbaren Effekt. Das ist kein Fehler, nur ein Hinweis.
- **R-3:** `Project.tsx` baut den Link mit ``href={`${github}`}``. Bei `github === null` würde daraus der Link `"null"`. Heute betrifft das keine Code-Karte (beide haben eine URL), also bleibt es Out of Scope. Es kann aber zum Problem werden, sobald ein Code-Projekt ohne GitHub hinzukommt.
- **R-4:** Ohne `loop` und mit nur 2 Slides können die deaktivierten Pfeile (`swiper-button-disabled`, Swiper-Default: reduzierte Opazität) wie ein Fehler wirken. Das ist das bestehende Verhalten und wird nur bei der manuellen Prüfung bewertet, nicht geändert.
- **R-5:** In `globals.css` ist `.swiper-pagination` mit `absolute … !important` überschrieben. Ob das den eigenen Pagination-Container (`.swiper-custom-pagination`) trifft, beeinflusst die Darstellung bei 2 Bullets. Das ist unverändertes Bestandsverhalten und wird in T-5 visuell geprüft.
- Nicht abgedeckt: automatisierte Tests (im Projekt nicht vorhanden). Die Prüfung von AK-9/10 erfolgt manuell.

## 7. Tasks

- [x] **T-1** – `app/_types/Projext.ts`: `image: string | null`. `app/_components/Project.tsx`: `<Image>` nur bei gesetztem `image` rendern. Formatieren mit Prettier. Das Quality Gate bleibt grün, weil die Daten noch nicht geändert sind. _(AK-7, AK-11, AK-12)_
- [x] **T-2** – `data/projects.json`: Einträge id 3 und id 5 entfernen. EFTA-Titel trimmen, `tech` auf `"Cinema 4D, Unreal Engine"` setzen, `image` auf `null` setzen. Formatieren mit Prettier und Quality Gate ausführen. _(AK-1, AK-2, AK-3, AK-4, AK-5, AK-6, AK-7, AK-11, AK-12)_
- [x] **T-3** – `app/_components/ProjektCarousel.tsx`: Props `onSlideChange` und `onSwiper` entfernen. Prüfen, dass `grep -r "console.log" app/` keine Treffer liefert, dann Quality Gate ausführen. _(AK-8, AK-12)_
- [x] **T-4** – Tastaturbedienung des Carousels im Browser prüfen (Tab zu Pfeilen/Bullets, Enter/Space). Falls sie nicht funktioniert und der Owner gemäß R-1 zustimmt: `A11y` aus `swiper/modules` importieren und in `modules` aufnehmen, dann Quality Gate ausführen. Lehnt der Owner ab, entfällt T-4 und AK-9 wird entsprechend angepasst. _(AK-9, AK-12)_
- **T-5** – Manuelle Abnahme mit `npm run dev`: Das Code-Carousel zeigt genau Mealove und The Wild Oasis. Die 3D-Sektion zeigt genau EFTA. Pfeile und Pagination funktionieren per Maus (und Tastatur, wenn T-4 umgesetzt ist). Darstellung bei 375 px, 768 px und 1280 px ohne leere Slides oder Layout-Bruch. Browser-Konsole frei von Fehlern und Logs. Abschließend das Quality Gate ausführen. Keine Code-Änderung, nur Verifikation. _(AK-3, AK-4, AK-8, AK-9, AK-10, AK-11, AK-12)_

## 8. Traceability

| AK    | Tasks                         |
| ----- | ----------------------------- |
| AK-1  | T-2                           |
| AK-2  | T-2                           |
| AK-3  | T-2, T-5                      |
| AK-4  | T-2, T-5                      |
| AK-5  | T-2                           |
| AK-6  | T-2                           |
| AK-7  | T-1, T-2                      |
| AK-8  | T-3, T-5                      |
| AK-9  | T-4, T-5 (Konflikt siehe R-1) |
| AK-10 | T-5                           |
| AK-11 | T-1, T-2, T-5                 |
| AK-12 | T-1, T-2, T-3, T-4, T-5       |

## Entscheidungen des Owners

- R-1 / AK-9: Option a. Das Swiper-Modul `A11y` wird ergänzt, sofern der Browser-Test in T-4 die fehlende Tastaturbedienung bestätigt. Keine neue Dependency.

## Abweichungen

- T-4: Der Browser-Test entfiel. Die fehlende Tastaturbedienung ist stattdessen statisch im Swiper-Quellcode belegt (siehe 03-review.md, F-1). `A11y` wurde daher gemäß Owner-Entscheidung ergänzt, ohne neue Dependency.
- T-5 (manuelle Abnahme) liegt beim Owner.
