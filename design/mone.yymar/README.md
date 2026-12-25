# mone.yymar in Claude Design

De groep `mone.yymar` in het Claude Design-project "Yoim Design System" komt uit deze map. De brief
staat in `../mone.yymar/docs/claude-design-brief.md`.

`schermen/` heeft elke route van mone.yymar.nl zoals hij nu is, telefoon (390, 2x) en desktop
(1280), licht en donker, met de verzonnen seed. Hij staat niet in git: ruim 20 MB, en het pakket
heeft geen `files`, dus elke app zou hem bij `npm install` meekrijgen.

## Opnieuw maken

```sh
# in ../mone.yymar, met de lokale stack van ../activit.yymar aan
npm run db:seed && npm run dev
# hier
node design/mone.yymar/schermen.cjs
```
