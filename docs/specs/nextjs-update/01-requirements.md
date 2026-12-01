# Requirements: nextjs-update

## 1. Ziel
Next.js (und das dazugehörige `eslint-config-next`) soll auf die aktuelle stabile Version gebracht werden, damit das Projekt wieder erfolgreich bei Vercel deployt werden kann. Im selben Zug werden alle übrigen Pakete auf Updatebedarf geprüft und, wo sinnvoll und risikoarm, aktualisiert.

## 2. Ist-Zustand
- `package.json`: `next` und `eslint-config-next` sind exakt auf `15.1.7` gepinnt. Weitere Dependencies: `react`/`react-dom` `^19.0.0`, `axios` `^1.8.1`, `react-hot-toast` `^2.5.2`, `swiper` `^11.2.4`, `tailwind-merge` `^3.0.2`.
- DevDependencies: `eslint` `^9`, `@eslint/eslintrc` `^3`, `typescript` `^5`, `@types/node` `^20`, `@types/react(-dom)` `^19`, `tailwindcss` `^3.4.1`, `postcss` `^8`, `prettier` `^3.5.2`, `prettier-plugin-tailwindcss` `^0.6.11`.
- Skripte: `lint` nutzt `next lint`.
- `next.config.ts`: leere Konfiguration.
- Genutzte Features im Code (Auswirkung bei Upgrade zu prüfen): `next/font` (`app/_components/fonts.ts`), `next/image`/`next/link` u. a. in `ProfileLogo.tsx`, `Navigation.tsx`, `Github.tsx`, `Linkedin.tsx`, Swiper in `ProjektCarousel.tsx`/`Project.tsx`, `react-hot-toast` in `Form.tsx`, Server Action `app/_lib/actions.ts` (axios → Telegram).
- Der konkrete Vercel-Fehler ist im Repo nicht dokumentiert (vermutlich Sicherheits-Block der alten Next-Version oder nicht mehr unterstützte Version).
- Aktueller Branch: `chore/update-nextjs`.

## 3. User Stories
- Als Owner möchte ich, dass die Website wieder bei Vercel deployt werden kann, damit Änderungen live gehen können.
- Als Owner möchte ich eine nachvollziehbare Übersicht, welche Pakete veraltet sind und was aktualisiert wurde, damit ich Risiken einschätzen kann.
- Als Besucher möchte ich, dass die Website nach dem Update unverändert aussieht und funktioniert (Navigation, Projekt-Carousel, Kontaktformular).

## 4. Akzeptanzkriterien
- AK-1: `next` und `eslint-config-next` stehen in `package.json` auf derselben, aktuellen stabilen Version (zum Umsetzungszeitpunkt per `npm view next version` ermittelt, keine Canary/RC).
- AK-2: `react`, `react-dom`, `@types/react`, `@types/react-dom` sind mit der gewählten Next-Version kompatibel (Peer-Dependencies ohne Warnung/Fehler bei `npm install`).
- AK-3: Für jedes Paket in `package.json` ist dokumentiert (Tabelle in `02-design.md` oder im Review): aktuelle Version, neueste Version, Entscheidung (aktualisiert / bewusst zurückgestellt) mit Begründung.
- AK-4: Alle Pakete mit Patch-/Minor-Updates sind aktualisiert, sofern sie keine Breaking Changes mitbringen.
- AK-5: Major-Updates (z. B. Tailwind 3 → 4, `@types/node`, ESLint) sind nur umgesetzt, wenn der Owner dem zugestimmt hat; andernfalls als zurückgestellt dokumentiert.
- AK-6: `package-lock.json` ist konsistent mit `package.json` (`npm ci` läuft fehlerfrei).
- AK-7: `npm audit` meldet nach dem Update keine High/Critical-Schwachstellen in Production-Dependencies; verbleibende Meldungen sind begründet dokumentiert.
- AK-8: Quality Gate läuft grün: `npm run typecheck && npm run lint && npm run build`, ohne neue Warnungen gegenüber dem Stand vor dem Update bzw. mit dokumentierter Begründung.
- AK-9: Entfernte oder deprecated APIs der neuen Next-Version (z. B. `next lint`, Config-Optionen) sind behandelt: Es gibt keine Deprecation-Warnungen im Build-/Dev-Output, oder sie sind dokumentiert und bewusst akzeptiert.
- AK-10: Funktional unverändert im Browser (Desktop und Mobile-Viewport) geprüft: One-Pager lädt ohne Konsolenfehler; Navigation und Scroll-Verhalten funktionieren; Projekt-Carousel (Swiper) und 3D-Projekte funktionieren; Fonts und Bilder werden korrekt angezeigt; kein sichtbarer Layout-/Styling-Unterschied.
- AK-11: Kontaktformular funktioniert weiterhin: Validierungs- und Fehlerfall zeigen Toast, Erfolgsfall sendet an Telegram (Server Action unverändert lauffähig). Test ohne Lesen/Ändern von `.env*`.
- AK-12: Hydration-Fehler oder React-Warnungen in der Browser-Konsole treten nicht auf.
- AK-13: Ein Vercel-Deployment (Preview) des Branches baut erfolgreich und die Preview-URL liefert die Seite aus. Falls Owner-seitig nötig: Vercel-Einstellungen (Node-Version, Framework-Preset) sind geprüft und das Ergebnis dokumentiert.
- AK-14: Es werden keine Änderungen an Inhalten, Design oder Komponentenverhalten vorgenommen, außer sie sind zwingend für die Kompatibilität nötig (dann im Review begründet).
- AK-15: Neu/geänderte Dateien sind mit Prettier formatiert; es wird nichts committet.

## 5. Nicht-Ziele / Out of Scope
- Neue Features, Redesign oder Inhaltsänderungen.
- Migration von Tailwind 3 auf 4, sofern nicht ausdrücklich freigegeben (ggf. eigenes Feature `tailwind-4`).
- Migration von ESLint-Setup oder Umstellung auf andere Tools (Biome o. ä.) über das für Next nötige Maß hinaus.
- Austausch von Bibliotheken (z. B. axios durch fetch, Swiper durch Alternative).
- Anpassungen an Vercel-Projekteinstellungen durch Agenten (nur Hinweise an den Owner).
- Nutzung experimenteller Next-Features (Turbopack-Produktionsbuild, React Compiler, Cache Components) – ggf. Folge-Features.

## 6. Offene Fragen
1. **Wie lautet die konkrete Vercel-Fehlermeldung?** Hilft, die Ursache (Sicherheits-Block, Node-Version, Build-Fehler) gezielt zu prüfen. Empfehlung: Log/Fehlertext des fehlgeschlagenen Deployments mitgeben.
2. **Sollen Major-Updates anderer Pakete (v. a. Tailwind 4, ggf. `@types/node` auf aktuelle LTS, Prettier-Plugin) mitgemacht werden?** Empfehlung: Nein in diesem Feature. Nur Next/React und Patch/Minor-Updates; Tailwind 4 als separates Feature, da Config- und Styling-Migration nötig ist.
3. **Versionen künftig pinnen oder mit `^` zulassen?** Aktuell sind `next`/`eslint-config-next` exakt gepinnt. Empfehlung: Pinning für Next beibehalten (reproduzierbare Builds), Rest wie bisher.
4. **Welche Node-Version nutzt Vercel/lokal?** Neuere Next-Versionen verlangen eine Mindest-Node-Version. Empfehlung: Node-LTS verwenden und optional `engines` in `package.json` festlegen (Entscheidung im Design).

## 7. Entscheidungen (Owner)
1. **Vercel-Fehler:** „Vulnerable version of Next.js detected, please update immediately." → Ursache ist der Sicherheits-Block für die verwundbare Version 15.1.7. Ziel ist eine Next-Version ohne bekannte Schwachstellen (laut Advisory/Vercel-Prüfung).
2. **Major-Updates:** **Ja, alle** Pakete werden auch auf Major-Versionen aktualisiert (inkl. Tailwind 4, `@types/node`, ESLint, Prettier-Plugin etc.). Damit ist die Tailwind-4-Migration in Scope und AK-5 gilt als freigegeben; der Nicht-Ziel-Punkt „Tailwind 4" in Abschnitt 5 entfällt. Der Architect muss Breaking Changes je Major-Update bewerten, Reihenfolge/Task-Schnitt so wählen, dass jeder Task einzeln commit- und prüfbar ist, und Risiken im Design ausweisen. Ein Major bleibt nur zurückgestellt, wenn er technisch nicht kompatibel ist (mit Begründung, Rückmeldung an Owner).
3. **Pinning:** `next` (und `eslint-config-next`) bleiben exakt gepinnt, übrige Pakete mit `^`.
4. **Node-Version:** Architect entscheidet (aktuelle Node-LTS, optional `engines` in `package.json`).
