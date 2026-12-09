# Design: Refactoring – wiederverwendbare Komponenten und Code-Optimierung

Bezug: `01-requirements.md` (freigegeben). **Out of scope** laut Entscheidung 4: AK-11, AK-12, AK-13, AK-21 (Feature `refactor-contact-form`). `Form.tsx` wird hier nur für Überschrift und Section-Wrapper angefasst; Zähler, Handler, Statusstrings, `useEffect` und Submit-Button bleiben unverändert.

## 0. Befunde zum Bestand (wichtig für das Design)

- **Stack weicht von CLAUDE.md ab:** `package.json` hat `next 16.4.6`, `tailwindcss ^4.3.5` (mit `@config "../../tailwind.config.ts"` in `globals.css`), `tailwind-merge ^3.7.2`. CLAUDE.md nennt Next 15 / Tailwind 3. Das Design richtet sich nach dem tatsächlichen Bestand (Tailwind 4: `!`-Suffix für important, `rounded-xs`/`shadow-xs`). Die Korrektur von CLAUDE.md ist nicht Teil dieses Features (Owner-Hinweis).
- **`dark:` ist in Tailwind 4 nicht wirkungslos:** Ohne eigene Konfiguration greift `dark:` per `@media (prefers-color-scheme: dark)`. Die `<hr>` in `Project3D` ist dadurch heute bei dunklem OS-Theme pink, bei hellem OS-Theme unsichtbar (`border-0`, kein Hintergrund). AK-15 (kein `dark:`) und AK-24 (visuell unverändert) widersprechen sich hier, siehe Risiken R-1 / offene Owner-Entscheidung.
- **react-hot-toast** setzt seine Basis-Styles (`background: #fff`, `max-width: 350px`, `padding: 8px 10px`, `line-height: 1.3`, …) per goober als **ungelayerte** CSS-Klasse; `toastOptions.className` wird zusätzlich gesetzt, `style` inline. Tailwind-4-Utilities liegen in `@layer utilities` und verlieren deshalb gegen goober, solange sie nicht `!important` sind (geprüft in `node_modules/react-hot-toast/dist/index.mjs`).
- `tailwind-merge` ist bereits Dependency, wird aber in `Navigation.tsx` wirkungslos genutzt (nur ein Argument). Es wird für `className`-Merges in den neuen Bausteinen verwendet, keine neue Dependency.
- `Projects3D`, `Project3D`, `IframeVideo`, `Project` haben kein `"use client"`, landen aber über `Work3D`/`ProjektCarousel` bereits heute im Client-Bundle. Daran ändert sich nichts.

## 1. Ansatz

Wenige, kleine **Server-Components** als Bausteine (`SectionContent`, `SectionHeading`, `SocialIcon`, `IconLink`, `AppToaster`) plus zwei Helfer-Module in `app/_lib/` (`sections.ts` als einzige Quelle für Anker/Nav-Labels, `projects.ts` für den Typ-Filter). Bestehende Komponenten werden auf diese Bausteine umgestellt, ohne Klassen zu ändern, die die Optik beeinflussen. Die Section-IDs werden typisiert (`SectionId`), sodass Navigation und Sections nicht auseinanderlaufen können.

Zwei Stellen mit echten Alternativen:

**A) Toaster-Farben (AK-10)**
- Option 1 (empfohlen): `toastOptions.className` / `containerClassName` mit Tailwind-Token-Klassen und `!`-Suffix (`border-accentGreen-1!`, `bg-primary-2!`, `text-primary-1!` …). Keine Hex-Werte, keine Inline-Styles, Tokens direkt aus `tailwind.config.ts`. `!` ist nötig wegen der ungelayerten goober-Styles (s. o.).
- Option 2: CSS-Variablen in `globals.css` (`--toast-border: theme("colors.accentGreen.1")` analog zu `.spinner`) und im `style`-Objekt `var(--toast-border)`. Hex-frei, aber weiterhin Inline-Style-Objekt (Konventionsverstoß) und zwei Orte für die Konfiguration.

**B) Section-Wrapper (AK-2)**
- Option 1 (empfohlen): Eigene Komponente `SectionContent` für das **innere** verankerte Element (`id` + `scroll-mt-20` + `w-full max-w-2xl`). `SectionModul` (äußerer Hintergrund mit `p-10`) bleibt.
- Option 2: `id`/`scroll-mt-20` in `SectionModul` verschieben. Verworfen: Der Anker säße dann 40 px (`p-10`) höher, Scroll-Positionen ändern sich (verletzt AK-2).

**AK-7 (Project/Project3D):** Es wird **keine** gemeinsame Titel/Beschreibungs-Komponente gebaut. Begründung: Titel (`Project`: `w-full rounded-xs px-1 lowercase`, block-artig; `Project3D`: `mt-1 text-base`, inline) und Beschreibung (`Project`: `robotoMono` + `pt-2`; `Project3D`: ohne) unterscheiden sich in jeder Klasse außer `bg-primary-2 font-bold text-accentPink-1`. Ein gemeinsamer Baustein bräuchte pro Teil einen `className`-Override und würde nichts vereinfachen. Geteilt wird nur die Konstante für die Wortanzahl (`PROJECT_DESCRIPTION_WORD_COUNT = 30`).

**Buttons:** `ProjectButton`, Submit-Button (`Form`) und Expander-Link-Button werden **nicht** zusammengeführt. Sie unterscheiden sich in Größe, Rundung, Schatten, Disabled-Zustand bzw. sind optisch ein Link. Der Submit-Button gehört zudem zum Folge-Feature `refactor-contact-form`. Hier nur A11y (`type`, `aria-expanded`) und das doppelte Toggle in `Work3D`.

## 2. Betroffene Dateien

| Pfad | Aktion | Zweck |
|---|---|---|
| `app/_lib/sections.ts` | neu | `SECTIONS`-Liste (id + Nav-Label), Typ `SectionId` |
| `app/_lib/projects.ts` | neu | `getProjectsByType()`, `PROJECT_DESCRIPTION_WORD_COUNT` |
| `app/_components/SectionContent.tsx` | neu | Verankerter Section-Wrapper (`id`, `scroll-mt-20`, Breite) |
| `app/_components/SectionHeading.tsx` | neu | Einheitliche Section-Überschrift |
| `app/_components/SocialIcon.tsx` | neu | Ein SVG-Icon-Baustein für `github`/`linkedin` (ersetzt `Github.tsx`/`Linkedin.tsx`) |
| `app/_components/IconLink.tsx` | neu | Externer Icon-Link mit Hover-Klassen, `rel`, `aria-label`, Größe |
| `app/_components/AppToaster.tsx` | neu | Zentrale Toaster-Konfiguration mit Token-Klassen |
| `app/_types/Projext.ts` → `app/_types/Project.ts` | umbenennen/ändern | Tippfehler; `ProjectType`-Union ergänzen |
| `app/page.tsx` | ändern | `Page`, `AppToaster`, `@/`-Importe, Hintergrund-Wechsel aus Liste |
| `app/_components/Navigation.tsx` | ändern | Einträge aus `SECTIONS`, `twMerge` entfernen |
| `app/_components/ProfileLogo.tsx` | ändern | `SectionContent`, `IconLink` (lg) |
| `app/_components/ProfileText.tsx` | ändern | `SectionContent`, `SectionHeading` (2x) |
| `app/_components/Work.tsx` | ändern | `SectionContent`, `SectionHeading`, unnötiges Fragment entfernen |
| `app/_components/Work3D.tsx` | ändern | `SectionContent`, `SectionHeading`, Toggle einmal definiert |
| `app/_components/Form.tsx` | ändern (minimal) | Nur `SectionContent` + `SectionHeading` (ohne `<p>`-Wrapper) |
| `app/_components/Project.tsx` | ändern | `IconLink` (md) nur bei `github`, `key`, Template-Strings, Typ-Import |
| `app/_components/Project3D.tsx` | ändern | `className=""` weg, `<hr>`-Klasse (Owner-Entscheidung R-1), Typ-Import, `title` an `IframeVideo` |
| `app/_components/IframeVideo.tsx` | ändern | Prop `title`, eindeutiger iframe-`title`, `video: string` statt `?? ""` |
| `app/_components/ProjectButton.tsx` | ändern | `type="button"`, `twMerge` statt Template-String/Default `""` |
| `app/_components/TextExpander.tsx` | ändern | `type="button"`, `aria-expanded` |
| `app/_components/ProjektCarousel.tsx` | ändern (Name bleibt) | Filter über `getProjectsByType("code")` |
| `app/_components/Projects3D.tsx` | ändern | Filter über `getProjectsByType("3d")` |
| `app/_components/SectionModul.tsx` | ändern | Nur Prettier (Anführungszeichen, Klassenreihenfolge) |
| `app/_components/Header.tsx` | ändern | Nur Prettier |
| `app/_components/Github.tsx` | löschen | ersetzt durch `SocialIcon` |
| `app/_components/Linkedin.tsx` | löschen | ersetzt durch `SocialIcon` |
| `app/_components/LoremIpsum.tsx` | löschen | ungenutzt (Entscheidung 1) |
| `app/_components/ProgressBar.tsx` | löschen | ungenutzt (Entscheidung 1) |

Nicht geändert: `data/projects.json`, `tailwind.config.ts`, `globals.css`, `app/_lib/actions.ts`, `layout.tsx`, `TechElement.tsx`, `VideoSkeleton.tsx`, `fonts.ts`.

## 3. Komponenten-Design

Alle neuen Komponenten sind **Server Components** (kein State, keine Events, keine Browser-APIs). Werden sie aus `Work3D`/`Form`/`ProjektCarousel` importiert, laufen sie dort automatisch im Client-Bundle mit; ein `"use client"` ist nicht nötig (AK-26).

### `app/_lib/sections.ts`
```ts
export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "throwback", label: "Throwback" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
```
Kein `"use server"` (das ist kein Server-Action-Modul).

### `SectionContent.tsx`
```ts
interface Props {
  id: SectionId;
  as?: "section" | "article" | "div"; // Default "section"
  className?: string;                  // z. B. "mb-8 text-lg", "mt-10"
  children: React.ReactNode;
}
```
Klassen: `twMerge("w-full max-w-2xl scroll-mt-20", className)`. Die bisherigen Elementtypen bleiben erhalten (`home`: section, `about`: article, `work`/`throwback`: section, `contact`: div).

Hinweis zu `w-full max-w-2xl` bei `home`/`about`, die das heute nicht haben: Der Elternteil ist `flex-col items-center`. `about` enthält lange Absätze, die Fit-Content-Breite ist daher heute schon `min(verfügbar, 672px)` = identisch zu `w-full max-w-2xl`. `home` wird breiter (bisher ~448 px Fit-Content), alle Inhalte sind aber zentriert (`items-center`, `mx-auto`, `justify-center`), sichtbar ändert sich nichts. Beim Screenshot-Vergleich (AK-24) explizit prüfen; Fallback: `className="w-auto max-w-none mt-10"` für `home`.

### `SectionHeading.tsx`
```ts
interface Props { children: React.ReactNode }
```
Rendert `<span className="mb-4 block text-xl font-black tracking-wide text-accentPink-1 uppercase">` (Klassenreihenfolge nach Prettier). Einzige Stelle der Klassenliste (AK-1). In `Form` entfällt der umgebende `<p>` (Preflight setzt `p { margin: 0 }`, daher optisch identisch). Element bleibt `span` (reines Refactoring); Umstellung auf `h2` siehe offene Punkte.

### `SocialIcon.tsx`
```ts
export type SocialIconName = "github" | "linkedin";
interface Props { name: SocialIconName; className?: string }
```
- Ein `<svg viewBox="0 0 24 24" width="512" height="512" aria-hidden="true" focusable="false">` mit `className={twMerge("h-20 w-20", className)}`; Pfade per `Record<SocialIconName, React.ReactNode>` (GitHub mit `<g>` und 8 Pfaden, LinkedIn 1 Pfad, unverändert übernommen).
- Entfernt: `id="Capa_1"`, `version`, `x`, `y` (AK-4). `<title>` entfällt, der zugängliche Name kommt vom Link (AK-19).

### `IconLink.tsx`
```ts
interface Props {
  href: string;
  icon: SocialIconName;
  label: string;          // zugänglicher Name, z. B. "GitHub profile"
  size?: "md" | "lg";     // md = h-8 w-8 (32 px), lg = h-12 w-12 (48 px); Default "md"
}
```
- Rendert `<Link href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>` mit `<SocialIcon name={icon} className={…} />`.
- Klassenliste `fill-accentGreen-1 transition-all duration-500 hover:scale-110 hover:fill-accentPink-1` steht nur hier (AK-3); Größe über `const SIZE_CLASSES = { md: "h-8 w-8", lg: "h-12 w-12" } as const`.
- Verwendungen:
  - `ProfileLogo`: `icon="github" label="GitHub profile" size="lg"`, `icon="linkedin" label="LinkedIn profile" size="lg"`.
  - `Project`: `{github && <IconLink href={github} icon="github" label={`${title} on GitHub`} />}` – der umgebende `<div className="pt-2">` wird mit in die Bedingung genommen (AK-18; bei den aktuellen Daten haben alle `code`-Projekte einen Link, sichtbar unverändert).

### `AppToaster.tsx`
Server Component, rendert `<Toaster>` aus react-hot-toast mit ausschließlich serialisierbaren Props:
- `position="top-center"`, `gutter={12}`, `containerClassName="m-2"` (ersetzt `containerStyle={{ margin: "8px" }}`; der Container setzt selbst kein `margin`, daher reicht die Klasse ohne `!`).
- `toastOptions={{ className: TOAST_CLASSES, success: { duration: 5000 }, error: { duration: 5000 } }}`
- `TOAST_CLASSES = "max-w-[500px]! border-2! border-accentGreen-1! bg-primary-2! px-6! py-3! text-[16px]! text-primary-1!"`
  - `text-[16px]` statt `text-base`, weil `text-base` in Tailwind 4 auch `line-height: 1.5` setzt und damit goobers `line-height: 1.3` überschreiben würde (sichtbare Höhenänderung).
  - `max-w-[500px]`, weil es kein Token mit exakt 500 px gibt (`max-w-lg` = 512 px).
  - Rahmen: `border-2` setzt in Tailwind 4 auch `border-style: solid`, entspricht `2px solid`.

### `Navigation.tsx`
Server Component bleibt. `SECTIONS.map(({ id, label }) => <li key={id}><Link href={`#${id}`} className={linkStyles}>{label}</Link></li>)`. `scroll={true}` ist Default und darf entfallen; `twMerge`-Import entfällt (AK-5, AK-17).

### `Work3D.tsx` (Client, bleibt)
State unverändert (`isOpen`). Toggle einmal definiert:
```tsx
const toggleButton = (
  <ProjectButton onClick={() => setIsOpen((open) => !open)}>
    {isOpen ? "Hide 3D projects" : "Show 3D projects"}
  </ProjectButton>
);
```
und an beiden Stellen `{toggleButton}` (AK-6). Ein gleiches Element zweimal zu rendern ist in React zulässig (keine Liste, kein `key` nötig).

### `ProjectButton.tsx`
```ts
interface Props { onClick: () => void; children: React.ReactNode; className?: string }
```
`<button type="button" className={twMerge("mt-4 rounded-md bg-accentGreen-1 p-2 font-bold text-primary-2 transition-all duration-300 hover:bg-accentPink-1", className)}>` (AK-15, AK-20).

### `TextExpander.tsx` (Client, bleibt)
`<button type="button" aria-expanded={isExpanded} …>`; Rest unverändert (AK-20).

### `IframeVideo.tsx`
```ts
interface Props { video: string; title: string }
```
`title={`${title} – video`}` am iframe, `src={video}` (der Aufrufer rendert nur bei truthy `video`) (AK-22). `ProjectVideo` wird nicht mehr benötigt und entfällt aus dem Typmodul (keine weiteren Nutzer).

### `Project.tsx` / `Project3D.tsx`
- `Project`: `alt={title}`, `<Link href={github}>` nur bei `github`, Tech-`key={tech}` (Werte pro Projekt eindeutig, siehe R-5), `wordCount={PROJECT_DESCRIPTION_WORD_COUNT}`. `` `${robotoMono.className} pt-2` `` bleibt (zwei Teile, kein „überflüssiger“ Template-String).
- `Project3D`: äußeres `<div>` ohne `className`; `<hr className="my-6 h-px border-0 …">` gemäß Owner-Entscheidung R-1; `<IframeVideo video={video} title={title} />`; Typ-Import `import type { Project } from "@/app/_types/Project"`.

### `app/page.tsx`
```tsx
const SECTION_COMPONENTS = [ProfileLogo, ProfileText, Work, Work3D, Form];
export default function Page() { … SECTION_COMPONENTS.map((Section, index) => (
  <SectionModul key={index} customBg={index % 2 === 0 ? "bg-custom1" : "bg-custom2"}><Section /></SectionModul>
)) }
```
Ergebnis identisch zur heutigen Abfolge custom1/2/1/2/1. `key={index}` ist hier zulässig (statische, nie umsortierte Liste) – alternativ `key={Section.name}`; Entwickler wählt, Hauptsache lint-grün. Importe auf `@/app/_components/…`. Dieser Teil (automatischer Wechsel) hat kein eigenes AK, folgt aber dem Ziel aus Abschnitt 1 („neue Section an genau einer Stelle“). Falls der Owner das nicht möchte, bleibt die manuelle Liste und nur `Page`/`AppToaster` werden umgesetzt.

## 4. Daten & Typen

- `data/projects.json`: **keine Änderung**.
- `app/_types/Project.ts` (umbenannt aus `Projext.ts`):
  ```ts
  export type ProjectType = "code" | "3d";
  export interface Project {
    id: string; title: string; subtitle: string | null; description: string;
    tech: string; github: string | null; image: string | null;
    type: ProjectType; video: string | null;
  }
  ```
  `ProjectVideo` entfällt (einziger Nutzer `IframeVideo` bekommt `string`).
- `app/_lib/projects.ts`:
  ```ts
  import projects from "@/data/projects.json";
  import type { Project, ProjectType } from "@/app/_types/Project";

  const allProjects = projects as Project[]; // JSON-Import typisiert `type` nur als string
  export const PROJECT_DESCRIPTION_WORD_COUNT = 30;
  export function getProjectsByType(type: ProjectType): Project[] { … }
  ```
  Die Type-Assertion ist die einzige Stelle, an der JSON in den Domänentyp überführt wird (kein `any`). Kein `"use server"`, da reiner Helfer, der auch vom Client (`ProjektCarousel`) importiert wird – wie heute schon landet `projects.json` dadurch im Client-Bundle.
- Server Actions: keine Änderung (`actions.ts` gehört zum Folge-Feature).

## 5. Styling / A11y

**Tokens:** ausschließlich vorhandene (`accentGreen-1`, `accentPink-1`, `primary-1`, `primary-2`, `primary-5`, `bg-custom1/2`). Keine neuen Tokens, keine Änderung an `tailwind.config.ts`. Einzige Arbitrary Values: `max-w-[500px]`, `text-[16px]` im Toaster (1:1-Übernahme der bisherigen px-Werte, keine Farben).

**Responsive:** Keine Breakpoint-Änderungen. Alle bestehenden responsiven Klassen (`sm:`, `md:` in Navigation/ProfileText) bleiben unverändert. Einzige Layout-relevante Änderung ist `w-full max-w-2xl` an `home`/`about` (siehe Abschnitt 3, AK-24 prüfen).

**A11y:**
- Externe Links: `rel="noopener noreferrer"` + `aria-label` (AK-19); SVGs `aria-hidden="true"` und `focusable="false"`, damit der Name nicht doppelt gelesen wird.
- Keine doppelten DOM-`id`s mehr (AK-4). Verbleibende IDs: 5 Section-Anker, `name`/`email`/`message` im Formular.
- `<button type="button">` an Toggle und Expander, `aria-expanded` am Expander (AK-20). Submit-Button bleibt `type="submit"`.
- iframe-`title` pro Projekt eindeutig (AK-22).
- Fokus-Darstellung der Links/Buttons unverändert (Browser-Default, keine `outline`-Änderung).
- Kontrast: unverändert, da keine Farbänderungen.

## 6. Risiken

- **R-1 (Owner-Entscheidung nötig) `<hr>` in `Project3D`:** `dark:bg-accentPink-1` wirkt in Tailwind 4 per `prefers-color-scheme`. AK-15 verlangt die Entfernung des `dark:`-Präfixes, AK-24 unveränderte Optik – beides gleichzeitig ist nicht möglich.
  - (a) `bg-accentPink-1` immer (empfohlen; entspricht der Ansicht mit dunklem OS-Theme, passend zur durchgehend dunklen Seite; für Nutzer mit hellem OS-Theme wird die Linie neu sichtbar).
  - (b) Klasse entfernen (Linie überall unsichtbar; ändert die Ansicht mit dunklem OS-Theme).
  - (c) `dark:` behalten und AK-15 für diesen Punkt aufheben.
  Der Reviewer muss wissen, mit welchem OS-Farbschema die Vorher-Screenshots entstehen.
- **R-2 Toaster-Optik:** Die Umstellung von Inline-Style auf `!important`-Klassen ist die riskanteste Stelle (Spezifität gegen goober). Erfolgs- und Fehler-Toast müssen manuell ausgelöst und verglichen werden (Rahmen, Hintergrund, Textfarbe, Padding, Breite 500 px, Zeilenhöhe, Position, Dauer). Fallback bei Abweichung: Option 2 (CSS-Variablen).
- **R-3 LinkedIn-Tooltip:** Das bisherige `<title>LinkedIn</title>` erzeugt beim Hovern einen nativen Tooltip; GitHub hatte keinen. Mit `aria-label` am Link und `aria-hidden` am SVG entfällt dieser Tooltip (kleine Verhaltensänderung zugunsten von „beide Icons gleichartig“, AK-19). Falls gewünscht, könnte `IconLink` zusätzlich `title={label}` setzen (dann Tooltip bei beiden).
- **R-4 Breite `home`/`about`:** siehe Abschnitt 3; optisch neutral erwartet, aber im Screenshot-Vergleich zu bestätigen.
- **R-5 Tech-`key`:** `key={tech}` setzt eindeutige Einträge pro Projekt voraus (aktuell erfüllt). Doppelte Einträge in künftigen Daten würden eine React-Warnung erzeugen.
- **R-6 Type-Assertion `projects as Project[]`:** Ein falscher `type`-Wert in `projects.json` wird vom Compiler nicht erkannt; das Projekt würde dann schlicht in keiner Sektion erscheinen. Eine Laufzeitvalidierung ist bewusst nicht Teil des Refactorings.
- **R-7 Stack-Doku:** CLAUDE.md nennt Next 15 / Tailwind 3, Bestand ist Next 16 / Tailwind 4. Nicht Teil dieses Features, sollte aber separat korrigiert werden (Agenten treffen sonst falsche Annahmen, z. B. zu `dark:`).
- **Nicht abgedeckt:** Formular-Logik (AK-11–13, 21), echte Heading-Hierarchie (`h1`/`h2`), verschachtelte `<section>` in `<section>` (SectionModul + SectionContent), wirkungslose Klassen `text-md`/`text-l` in `Navigation` (bleiben unangetastet, da kein AK; Entfernen wäre optisch neutral), `aria-expanded` am 3D-Toggle, Inline-Prettier-Abweichungen in `tailwind.config.ts`.

## 7. Tasks

Jeder Task endet mit `npx prettier --write <geänderte Dateien>` und grünem Quality Gate (`npm run typecheck && npm run lint && npm run build`).

- [x] **T-1** `LoremIpsum.tsx` und `ProgressBar.tsx` löschen. → AK-9, AK-23
- [x] **T-2** `app/_types/Projext.ts` nach `app/_types/Project.ts` umbenennen, `ProjectType` ergänzen, `ProjectVideo` vorerst behalten; Importe in `Project.tsx`, `Project3D.tsx`, `IframeVideo.tsx` auf `@/app/_types/Project` umstellen (`import type`). → AK-16, AK-17
- [x] **T-3** `app/_lib/projects.ts` anlegen (`getProjectsByType`, `PROJECT_DESCRIPTION_WORD_COUNT`); `ProjektCarousel` und `Projects3D` nutzen den Helfer. → AK-8
- [x] **T-4** `SectionHeading.tsx` anlegen und in `ProfileText` (2x), `Work`, `Work3D`, `Form` (ohne `<p>`-Wrapper) einsetzen. → AK-1
- [x] **T-5** `app/_lib/sections.ts` und `SectionContent.tsx` anlegen; `ProfileLogo` (home), `ProfileText` (about, `as="article"`), `Work`, `Work3D`, `Form` (`as="div"`) umstellen; Fragment in `Work` entfernen. → AK-2
- [x] **T-6** `Navigation.tsx` auf `SECTIONS` umstellen, `twMerge` entfernen; `Header.tsx` Prettier-formatieren. → AK-5, AK-14
- [x] **T-7** `SocialIcon.tsx` und `IconLink.tsx` anlegen; `ProfileLogo` (lg, 2x) und `Project` (md, nur bei `github`) umstellen; `Github.tsx`/`Linkedin.tsx` löschen. → AK-3, AK-4, AK-18, AK-19
- [x] **T-8** `ProjectButton` (`type="button"`, `twMerge`), `TextExpander` (`type="button"`, `aria-expanded`), `Work3D` (Toggle einmal definiert, funktionales Update). → AK-6, AK-15, AK-20
- [x] **T-9** `IframeVideo` mit `title`-Prop und `video: string`, `ProjectVideo` aus dem Typmodul entfernen; `Project3D` (`className=""` weg, `<hr>` gemäß R-1, `title` durchreichen, Word-Count-Konstante); `Project` (`alt={title}`, `key={tech}`, Word-Count-Konstante). AK-7 wird durch Beibehalten getrennter Karten mit Begründung (Abschnitt 1) erfüllt. → AK-7, AK-15, AK-22
- [x] **T-10** `AppToaster.tsx` anlegen; `app/page.tsx`: `Page`, `AppToaster`, `@/`-Importe, Hintergrund-Wechsel aus Liste. Toasts manuell auslösen und mit Vorher vergleichen (R-2). → AK-10, AK-15
- [x] **T-11** `SectionModul.tsx` Prettier-formatieren; Abschluss-Checks: `npx prettier --check` über alle geänderten/neuen Dateien, `grep -rn "LoremIpsum\|ProgressBar" app/`, `grep -rnE "#[0-9A-Fa-f]{6}" app/ --include=*.tsx`, `grep -rn "Capa_1\|dark:\|className=\"\"\|console.log\|: any" app/`, `grep -rn "use client" app/` (nur `Work3D`, `Form`, `TextExpander`, `ProjektCarousel`), `package.json` ohne Diff; Quality Gate. → AK-9, AK-10, AK-14, AK-17, AK-23, AK-26
- **T-12** Regression (Reviewer): Vorher/Nachher-Screenshots bei 375/768/1280 px für alle fünf Sections inkl. geöffneter 3D-Projekte und aufgeklapptem Text (OS-Farbschema notieren, R-1); Funktionstest Carousel (Pfeile, Pagination, Tastatur), Expander, 3D-Toggle (beide Buttons), Navigation-Scrollpositionen, Formular inkl. Erfolgs-/Fehler-Toast und Feld-Reset; DOM auf doppelte IDs prüfen. → AK-2, AK-4, AK-24, AK-25

Empfohlene Commit-Schnitte (Owner committet selbst): je Task ein Commit, z. B. `Chore: Ungenutzte Komponenten entfernen` (T-1), `Refactor: Projekttyp-Datei umbenennen` (T-2), `Refactor: SectionHeading einführen` (T-4), `Fix: Externe Icon-Links barrierefrei und github null abfangen` (T-7) usw.

## 8. Traceability

| AK | Tasks |
|---|---|
| AK-1 | T-4 |
| AK-2 | T-5, T-12 |
| AK-3 | T-7 |
| AK-4 | T-7, T-12 |
| AK-5 | T-6 |
| AK-6 | T-8 |
| AK-7 | T-9 (Begründung Abschnitt 1) |
| AK-8 | T-3 |
| AK-9 | T-1, T-11 |
| AK-10 | T-10, T-11 |
| AK-11 | out of scope (`refactor-contact-form`) |
| AK-12 | out of scope (`refactor-contact-form`) |
| AK-13 | out of scope (`refactor-contact-form`) |
| AK-14 | T-6, T-11 (jeder Task formatiert seine Dateien) |
| AK-15 | T-8, T-9, T-10 |
| AK-16 | T-2 |
| AK-17 | T-2, T-11 |
| AK-18 | T-7 |
| AK-19 | T-7 |
| AK-20 | T-8 |
| AK-21 | out of scope (`refactor-contact-form`) |
| AK-22 | T-9 |
| AK-23 | T-1 bis T-11 (Quality Gate je Task), T-11 |
| AK-24 | T-12 |
| AK-25 | T-12 |
| AK-26 | T-11 |

## Entscheidungen des Owners (Gate 2)
1. Trennlinie in `Project3D`: Variante (a), immer pink, kein `dark:`.
2. LinkedIn-Tooltip: Das `<title>` entfällt, beide Icons bekommen ihren Namen über `aria-label`.
3. `page.tsx`: Der automatische Hintergrund-Wechsel aus einer Liste wird umgesetzt.
4. Überschriften bleiben `span`; die Umstellung auf `h2` ist out of scope.
Das Design ist freigegeben.

## Abweichungen
- **T-2/T-3 (Reihenfolge):** `ProjectType` wurde in T-2 angelegt, `Project.type` blieb dort aber `string`. Erst in T-3 wurde auf `type: ProjectType` umgestellt, weil der JSON-Import sonst nicht zum Typ passt (Typecheck rot) und die Assertion erst in `app/_lib/projects.ts` existiert. Dadurch ist das Quality Gate nach jedem Task grün.
- **T-9:** `ProjectVideo` wurde wie vorgesehen aus dem Typmodul entfernt (T-2 hatte den Typ vorübergehend behalten).
- **T-10:** In `app/page.tsx` ist `key={index}` gesetzt (statt `Section.name`), da Funktionsnamen im Production-Build minifiziert werden können.
- **T-11:** `git status`/`prettier --check` und alle grep-Checks wie geplant ausgeführt: keine Treffer für LoremIpsum/ProgressBar, Hex-Farben, `Capa_1`, `dark:`, `className=""`, `console.log`, `: any`; `"use client"` nur in `ProjektCarousel`, `Work3D`, `Form`, `TextExpander`; `package.json` ohne Diff.
