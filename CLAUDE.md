# Portfolio – Stephan Kugler

Persönliche Portfolio-Website (One-Pager). Live auf Vercel. Sprache der Website: Englisch. Sprache von Specs/Doku/Kommunikation mit dem Owner: Deutsch.

## Stack
Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3 · Swiper · react-hot-toast · axios (nur in Server Action).

## Befehle
- `npm run dev` – Dev-Server (localhost:3000)
- `npm run typecheck` – `tsc --noEmit`
- `npm run lint` – ESLint (next lint)
- `npm run build` – Production-Build
- **Quality Gate** (vor jedem Commit/Review): `npm run typecheck && npm run lint && npm run build`

## Struktur
- `app/page.tsx` – setzt die Sections zusammen (jeweils in `SectionModul` mit `bg-custom1`/`bg-custom2` im Wechsel)
- `app/_components/` – UI-Komponenten (PascalCase, eine Komponente pro Datei, Default-Export)
- `app/_lib/` – Server Actions und Helfer (`actions.ts` = Kontaktformular → Telegram)
- `app/_types/` – gemeinsame Typen
- `app/_styles/globals.css` – globale Styles
- `data/projects.json` – Projektdaten (Quelle für Carousel/3D-Projekte)
- `docs/specs/<slug>/` – Artefakte des Agent-Workflows (lokal, per `.gitignore` nicht im Repo; nie committen)

## Konventionen
- Server Components by default; `"use client"` nur wenn Hooks/Events/Browser-APIs nötig sind, so klein wie möglich.
- Styling ausschließlich mit Tailwind und den Theme-Tokens aus `tailwind.config.ts` (`primary-*`, `accentGreen-*`, `accentPink-*`, `bg-custom1/2`). Keine Inline-Styles, keine neuen Hex-Farben ohne Token.
- Import-Alias `@/` für Pfade aus dem Projekt-Root.
- Kein `any`, keine `console.log` im Commit, keine unbenutzten Imports.
- Prettier mit `prettier-plugin-tailwindcss` (Doppelte Anführungszeichen, Semikolons). Neue/geänderte Dateien formatieren: `npx prettier --write <dateien>`.
- Barrierefreiheit: semantisches HTML, `alt`-Texte, Tastaturbedienbarkeit, ausreichend Kontrast.
- Secrets nur über `.env.local` (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`). `.env*` nie lesen, ändern oder committen.
- Neue Dependencies nur, wenn im Design begründet.

## Git
- Nie direkt auf `main` arbeiten. Branch-Schema: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`.
- Commit-Messages im Stil der Historie: `Feat: …`, `Fix: …`, `Refactor: …`, `Chore: …`, `Docs: …`.
- **Claude und alle Agenten committen nie von selbst.** Änderungen bleiben uncommittet im Arbeitsbaum; der Owner prüft sie und committet kleinteilig selbst. Claude schlägt nur Commit-Nachrichten mit Dateiliste vor.
- PRs erstellt der Owner manuell. Agenten pushen nicht und mergen nicht.

## Agent-Workflow
Requirements → Architect → FE Dev → Reviewer. Start mit `/feature <Idee>`, Review einzeln mit `/review`.
Agenten: `.claude/agents/`. Übergabe über Dateien in `docs/specs/<slug>/` (`01-requirements.md`, `02-design.md`, `03-review.md`).
Nach Requirements und Architect gibt es je ein Freigabe-Gate durch den Owner.
