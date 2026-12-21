# Prompt voor Claude Code: de kaarten van mone.yymar

Pak eerst `mone-yymar-ontwerp.zip` uit in `../yoim-ds/design/mone.yymar/`. Plak daarna alles onder de lijn in Claude Code, in de map waar `yoim-ds` en `mone.yymar` naast elkaar staan.

---

## Wat we doen

Elke pagina van mone.yymar klopt qua inhoud, maar het zijn vooral getallen en rijen in kaarten. Elke kaart krijgt een beeld dat één vraag beantwoordt. Minder woorden, uitleg achter een tik, nette tooltips en rustige beweging. **De look, de navigatie, de paginakoppen en het rekenwerk blijven.**

## Het ontwerp

Het ontwerp staat in `yoim-ds/design/mone.yymar/` (en in het Yoim Design System, map `mone.yymar`). Open `Kaarten.html` via een lokale server (`npx serve`).

- "Kaarten kiezen" toont de varianten. **Bouw alleen de variant uit de tabellen hieronder.** Dat is steeds die met "mijn voorstel", en bij Vermogen, Kansen en Skins de enige die er staat.
- "Hele pagina" toont de volgorde op telefoon en desktop.
- De code van elke kaart staat in `k1.js` en `k2.js`, te vinden op de id uit de tabel (`{id:'pot'`). Lees die voor de verhoudingen, labels, kleuren en tooltipteksten. `stijl.css` heeft de beweging.
- **Neem de code niet over.** Het is een schets met vaste, verzonnen bedragen. Elk bedrag, elk aantal en elke maand komt uit de bestaande `lib/`.

## Regels

- Lees in elke repo eerst `CLAUDE.md`. `bash scripts/check.sh` is groen voor elke commit.
- Commit lokaal, per pagina één commit. **Niet pushen en niet taggen.**
- **Geen schemawijziging.** Alles wat hier staat kan met de data die er is. Loop je toch tegen iets aan dat niet kan, stop dan bij die kaart en vraag het.
- Alleen variabelen van yoim. Geen hex, geen rolnaam van me.
- **Oranje is hooguit één ding per kaart:** nu, jij, of de keuze. Gewone data loopt in inkt: `--text-muted`, `--text-subtle`, `--border-strong`. Winst in `--success`, verlies in `--danger`. Tekst staat nooit in `--text-subtle`.
- Wat verwacht of niet echt van jou is, krijgt arcering of een stippelrand.
- Centen alleen in tooltips en bij brieven, niet meer in de koppen.
- **Acties en formulieren blijven allemaal werken:** elke `Omklap`, elke lijst om iets weg te halen, elke jaarkeuze. Een actie staat rechts in de groepkop, zoals nu.
- **Kaarten die niet in een tabel staan blijven zoals ze zijn**, ook de voorwaardelijke (Te doen, Promotie en Kansen op Auto, Variabel, Winstdeling op Pensioen) en alle lege staten.
- Imke en "jullie": gebruik de naam uit de data, zoals nu. "Noor" en "Daan" zijn voorbeelddata.

## Deel 1: `yoim-ds`

Wat meer apps kunnen gebruiken landt hier. Bouw deze onderdelen, versie 0.12.0.

| Component | Bestand | Wat | Gebruikt voor |
|---|---|---|---|
| `TipLayer` | `tip-layer.tsx` | Verhuist uit `../mone.yymar/components/tip-laag.tsx`, gedrag ongewijzigd | alles |
| `InfoButton` | `info-button.tsx` | De `i` in de groepkop, 22 px met een tapvlak van 44. Opent de uitleg op tik en met Enter, Escape sluit | uitleg die nu onder kaarten staat |
| `Reveal` | `reveal.tsx` | Speelt de beweging één keer af als de kaart in beeld komt | alle grafieken |
| `Columns` | `columns.tsx` | Kolommen, per kolom gestapeld in segmenten, met keuze (`selected`, `onSelect`) en een lijn (`reference`) | komende jaren, aflossingen, laden, sinds de start |
| `Waterfall` | `waterfall.tsx` | Kolommen die op elkaar verder bouwen, met verbindingslijntjes | loonstrook partner |
| `DivergingBars` | `diverging-bars.tsx` | Liggende balken links en rechts van een nullijn | studieschuld bij de koop, rente opnieuw vast |
| `DayBars` | `day-bars.tsx` | Staande staven rond nul, met keuze | skins per dag |
| `Treemap` | `treemap.tsx` | Vlakken naar grootte; de indeling is pure code in `treemap.ts` | de pot, posities, stoppen |
| `UnitGrid` | `unit-grid.tsx` | Vakjes in rijen, per vakje een staat (vol, leeg, nu, verwacht) en eventueel een teken | van elke honderd euro, termijnen, looptijd, verlof |
| `Timeline` | `timeline.tsx` | Staande lijn, het eerste punt groot, een knik bij een lang gat | wat komt er |
| `YearLine` | `year-line.tsx` | Twaalf maanden op een lijn met momenten erop en eronder | komende 12 maanden, winstdeling |
| `StageTrack` | `stage-track.tsx` | Rijen met stations, gevuld tot waar het staat | belasting |
| `LineArea` | `line-area.tsx` | Eén of twee lijnen, het vlak ertussen gekleurd (ook anders boven en onder een drempel), met stroken voor de tooltip | beleggen, skins, aftrek, km, hypotheek, studieschuld, stoppen |

Alles wat hier niet staat (`HouseShape`, `PersonRing`, de trechter en het vat van Pensioen, de saldobalk van Vermogen) is van mone alleen en komt in `mone.yymar/components/`.

**Hoe ze gebouwd zijn**
- **Breedte.** Kolommen, balken, vakjes en vlakken zijn HTML met percentages, geen svg. Alleen lijnen zijn svg, met `preserveAspectRatio="none"` en `vector-effect: non-scaling-stroke`, en de labels liggen er als HTML overheen. Zo is 12 px overal 12 px, is er één versie in plaats van een mobiele en een brede, en werkt het in een server component.
- **Props zijn data.** Een component rekent niet met geld en kent geen mone. Hij krijgt getallen, labels en per punt een `tip` in de vorm `wanneer|hoeveel|ten opzichte van wat`.
- **Kleur is een rol**, geen waarde: `tone` is `accent`, `ink`, `muted`, `soft`, `success`, `danger` of `expected`.
- Labels in een vlak krijgen de kleur die daarop leesbaar is. Past een label niet, dan vervalt het en zegt de tooltip het.

**Tooltips**
- Elke waarde die afgerond, weggelaten of niet benoemd is, heeft een tooltip met het hele bedrag.
- Bij `LineArea` hoef je geen punt te raken: onzichtbare stroken geven de dichtstbijzijnde datum, met een lichte strook die laat zien waar je bent.
- Vlakken en losse punten zijn met Tab te bereiken. Stroken niet, dat zouden er tientallen zijn; de grafiek heeft een `aria-label` met begin, eind en uitschieters.
- In een component met keuze geeft een tik de keuze, niet de tooltip.

**Beweging**, in `styles/grafiek.css`. Neem `.groei-x` en `.groei-y` over uit `../mone.yymar/styles/kaarten.css`.
- **Bij het verschijnen, één keer:**
  - kolommen groeien omhoog, balken naar rechts, staven rond nul vanaf de nullijn (480 ms, `--ease-glas`, hooguit 360 ms verspreid);
  - lijnen worden van links zichtbaar met een `clip-path` (700 ms);
  - vakjes en vlakken komen op met schaal .86 en opacity (`--dur-glas`), ringen lopen vol (700 ms);
  - labels in een kolom- of balkgrafiek volgen na 260 ms.
- **Bij een keuze:** alleen wat verandert beweegt, in `--dur-glas`. Vervang de grafiek dus niet, werk hem bij. Een grote waarde telt in 300 ms naar de nieuwe.
- **Bij slepen:** geen overgang. Alles volgt de vinger.
- **Bij themawissel** speelt er niets opnieuw af.
- `prefers-reduced-motion`: alles staat er direct.
- Zonder JavaScript staat de grafiek er gewoon. `Reveal` verbergt pas iets als hij zelf draait.

**Tests:** de indeling van `Treemap` (oppervlak klopt met de waarde, niets valt buiten de rand) en de schaal van `Waterfall` en `DivergingBars` (nul, negatief, alles nul).

Zet in `CHANGELOG.md` onder "Let op bij het bijwerken" dat mone.yymar zijn `tip-laag.tsx`, `.tip` en `.groei-*` weghaalt. Draai `scripts/check.sh`, commit lokaal en **stop**. Meld dat 0.12.0 klaarstaat: ik zet de tag zelf.

## Deel 2: `mone.yymar`, na de tag

Pin eerst de nieuwe tag en haal weg wat naar `@yoim/ds` verhuisde. Daarna de pagina's in deze volgorde.

**Bij elke pagina**
- Werk `loading.tsx` bij: zelfde groepkoppen en de gemeten hoogte op 390 en 1280 met de seed.
- Op desktop twee kolommen, in de indeling van "Hele pagina". Een pagina met één kaart krijgt die over de volle breedte.
- Haal weg wat door jouw wijziging nergens meer gebruikt wordt.
- Nieuwe berekeningen zijn pure functies in `lib/` met tests.

### 1. Volgend huis (`/huis/volgend`)

| Kaart | id | Wordt | Vraag |
|---|---|---|---|
| Binnen bereik | `bereik` B | Twee huizen, hoogte is prijs: dit huis en het volgende, met het verschil ertussen | Wat kunnen we kopen als dit huis verkocht is? |
| Maximale hypotheek | `hypo` A | Blokken van één jaarinkomen, gesplitst in de twee inkomens, met de rentekeuze eronder | Hoeveel wil de bank ons lenen, en wat doet de rente? |
| De pot | `pot` A | `Treemap` met de groei per maand als pil | Waar bestaat ons eigen geld uit? |
| Studieschuld bij de koop | `studie` B | `DivergingBars`: uit de pot, meer hypotheek, samen | Eerst aflossen of houden, waarmee kopen we meer? |
| De komende jaren | `jaren` A | `Columns` met keuze: hypotheek en eigen geld | Wordt er meer mogelijk als we wachten? |

- **De rente geldt voor de hele pagina, zoals nu.** Het ontwerp laat alleen de hypotheekkaart meebewegen; dat is een beperking van de schets. Reken in `volgendData` de vier rentes in één keer uit, zodat wisselen direct gaat zonder nieuwe aanvraag. `?rente=` blijft in de URL en een andere waarde in de link blijft werken.
- **Een huis vul je naar oppervlak, niet naar hoogte**, anders lijkt het deel in de punt van het dak te klein. Zet dat als pure functie in `lib/` met tests (0, dakrand, 1). `HouseShape` komt terug op Overzicht.
- Eigen geld in het huis is de pot min kosten koper; de tooltip noemt beide.
- Is aflossen de betere keuze, dan draait de kaart om: kop "Aflossen", en de regels tonen wat houden kost. Maakt het niets uit, dan zegt de kop dat.
- Is de waarde van dit huis onbekend, dan staat alleen het volgende huis er.
- In de `i`: leennormen en energielabels bij de hypotheek, hoe de overwaarde is opgebouwd bij de pot, de aannames bij de komende jaren. De regel over aftrekbare rente komt in de tooltip van het hypotheekdeel.

### 2. Overzicht (`/`)

| Kaart | id | Wordt | Vraag |
|---|---|---|---|
| Komende 12 maanden | `jaar` B | `YearLine` | Wanneer komt er meer binnen dan normaal? |
| Waar je salaris heen gaat | `heen` A | `UnitGrid` van honderd | Hoeveel van mijn salaris houd ik over? |
| Vermogen | `vermogen` A | Bezit boven nul, schuld eronder, de lijn is netto | Hoe sta ik ervoor? |
| Huis | `huisk` A | `HouseShape` met de lijn van 80% | Hoeveel van het huis is van ons? |
| Wat komt er | `komt` A | `Timeline` | Wat staat er te gebeuren, en hoe ver weg is het? |

- **De belastingteruggave staat op de lijn, maar telt niet mee in het totaal.** Gebruik `huis.loan.chance`, in juni van het jaar na het belastingjaar. Open groen rondje, en de tooltip zegt dat hij niet meetelt. Is er geen kans, dan staat hij er niet.
- Een lening die in deze twaalf maanden klaar is, staat onder de lijn. Meer dan één moment in een maand: ze delen het punt en krijgen elk een eigen label en tooltip.
- **De winst van december ontbreekt als je na december kijkt**, zoals de `ponytail` in `prognose()` al zegt. Schat hem dan met de winstdeling van het lopende jaar. De kaart heet al prognose; de tooltip zegt "geschat".
- Een salarisverhoging binnen het jaar is ook een moment: "+€ 153 per maand" bij die maand.
- **De overwaarde telt niet mee in Vermogen.** Bewuste keuze. Is netto positief, dan ligt de lijn boven nul.
- De honderd vakjes tellen altijd op tot honderd: rond af met de grootste resten. Een post boven nul krijgt minstens één vakje.
- "Einde lease" en "Laadpunt van jou" vallen op dezelfde dag en worden één punt. Meer dan zes momenten: de rest achter "Nog 3 later".
- Elk moment en elke kaart linkt naar dezelfde pagina als nu.
- Kansen blijft, met een tooltip per rij.

### 3. Uitgeleend (`/uitgeleend`)

| Kaart | id | Wordt | Vraag |
|---|---|---|---|
| Nog open | `open` A | Een ring per lening, met naam en bedrag | Wie heeft nog wat van mij? |
| Lening met maandbedrag | `golf` A | `UnitGrid` van termijnen | Loopt het op schema, en wanneer is het klaar? |
| Aflossingen | `aflos` B | `Columns` per maand, met keuze | Wat kwam er het laatst binnen? |

- De kaarten van de kleine leningen vervallen: ze zitten in "Nog open". **Een aflossing toevoegen of weghalen moet daar blijven kunnen**, dus een tik op een ring opent het formulier van die lening.
- Afgelost is een groene ring met een vinkje. Meer dan drie leningen: twee rijen.
- Een vakje is één maandbedrag. Een dubbele aflossing vult er twee en krijgt "2×". Deelt de hoofdsom niet precies, dan is het laatste vakje kleiner gevuld. Een aflossing die geen heel maandbedrag is, vult een vakje voor een deel.
- Is de lening afgelost, dan zijn alle vakjes vol en is de kop "afgelost" met de datum.
- "op schema", "loopt voor" en "loopt achter" blijven als pil. Een gemiste maand staat in één regel onder de vakjes.
- Volgorde op de telefoon: open, lening, aflossingen.

### 4. Belasting (`/salaris/loonstroken/belasting`)

| Kaart | id | Wordt | Vraag |
|---|---|---|---|
| Terug per jaar | `terug` B | `StageTrack`: aangifte, voorlopig, definitief | Wat krijgen we terug, en wat staat er nog open? |
| Voorlopige aanslag | `kans` A | Twee wegen naar hetzelfde geld, met de knop | Moet ik iets aanvragen? |
| Aftrek eigen woning | `aftrek` A | `LineArea` tot de rente opnieuw vastgezet wordt | Hoe lang blijft die teruggave zo hoog? |
| Brieven | `brieven` A | Eén regel per jaar, open geeft de brieven | Waar staat die ene brief? |

- De stand per station komt uit de brieven. Hebben jullie allebei een brief, dan telt een station pas als beide er zijn; de tooltip noemt ze apart.
- De laatste vier jaren, oudere achter een tik. Moet je betalen, dan staat het bedrag er met een min in `--danger`.
- Bij `kans.monthly` zegt de bovenste weg "elke maand" met het maandbedrag, in plaats van één datum. Gebruik "binnen een paar weken", geen verzonnen datum.
- Een brief weghalen blijft kunnen in de opengeklapte lijst. Verzamelinkomen en aftrek staan daar ook.

### 5. Beleggen (`/beleggen`) en Skins (`/beleggen/skins`)

| Kaart | id | Wordt | Vraag |
|---|---|---|---|
| Totaal | `btot` A | `LineArea`: inleg met de winst erop | Hoe staat de portefeuille? |
| Posities | `bpos` A | `Treemap`, kleur naar resultaat | Waar zit het geld, en wat doet het goed? |
| Per dag | `bdag` A | De kalender van nu, zonder de drie vakjes, de alinea en de legenda | Hoe ging vandaag, en hoe gaat de maand? |
| Skins (op Beleggen) | `bskin` A | Eén regel met aantal en waarde | En de skins? |
| Totaal skins | `stot` A | `LineArea`, groen boven en rood onder wat je betaalde | Zijn ze meer waard dan ik betaalde? |
| Skins | `slijst` A | Tegels, de volglijst met een stippelrand | Welke doet het goed? |
| Naar en van CSFloat | `scs` A | Twee balken op dezelfde schaal | Heeft het geld opgeleverd? |
| Per dag, skins | `sdagk` B | `DayBars` | Hoe gaat de maand? |

- **Fondsnamen:** een pure functie haalt de uitgever en de staart eraf ("iShares Core MSCI World UCITS ETF" wordt "MSCI World", "Koninklijke Philips" wordt "Philips"). Herkent hij niets, dan blijft de naam heel. In het ontwerp staat "Wereld"; dat vraagt een extra veld en doen we niet. De volle naam, het aantal en de GAK staan in de tooltip.
- Een positie die te klein is voor een label krijgt een regel onder de vlakken.
- Is het totaal onder de inleg, dan kleurt het vlak tussen de lijnen rood.
- De maandknoppen van de kalender blijven, ook bij de staven van Skins. Beste en slechtste dag vervallen; ze zijn het donkerst. "Gestort" en "gekocht" komen in de `i`, alleen als er die maand iets was.
- De desktopband Uitsplitsing blijft.
- De skinnaam in twee regels: soort en patroon. Slijtage en float in de tooltip. Het percentage zegt "in een maand".
- De overboekingen van CSFloat blijven achter een tik.

### 6. Salaris

| Pagina | Kaart | id | Wordt | Vraag |
|---|---|---|---|---|
| Nu | Sinds de start | `start` A | `Columns` als treden | Hoe ben ik hier gekomen? |
| Vooruit | Promotie | `promo` A | Alleen het verschil, met de auto eronder | Wat levert promotie echt op? |
| Loonstroken | Winstdeling | `winst` A | `YearLine` met twee momenten | Wat heb ik al, en wat komt er nog? |
| Partner | Per jaar | `partner` A | `Waterfall` van bruto naar uitbetaald | Wat bleef er van het brutoloon over? |
| Samen | Samen per jaar | `samen` A | Ring met twee helften, daaronder een link naar Volgend huis | Wat verdienen we samen, en wat kunnen we daarmee? |
| Verlof | Saldo | `saldo` A | `UnitGrid` van dagen | Hoeveel heb ik nog, en vervalt er iets? |
| Verlof | Kopen of verkopen | `ruil` A | Een schuif | Wat kost een dag erbij, en wat levert een dag op? |

- **Sinds de start:** bij meer dan vijf stappen de eerste en de laatste vier, de rest achter een tik.
- **Promotie:** schaal en datum blijven te kiezen (`Bewerkbaar`), nu rechts in de groepkop. Bruto per jaar en netto per maand nooit bij elkaar optellen. Levert promotie niets op, dan staat er € 0 zonder balk.
- **Winstdeling:** per jaar, met dezelfde jaarkeuze als Uitbetaald. Is december binnen, dan krijgt die ook een vinkje; de prognose staat dan in de tooltip.
- **Samen:** de link toont de koopprijs uit `volgendData`. Lukt die niet, dan is het de tekstlink van nu. De twee regels over wat bruto is gaan in de `i`.
- **Verlof:** een vakje is een dag van `LEAVE.hoursPerDay`; een halve dag is half gevuld. Vakjes die vervallen krijgen een stip, met één regel per vervaldatum eronder. De kaart Vervaldata vervalt.
- **Schuif:** links tot de bovenwettelijke dagen (`b.extra`), rechts tot 5. In de regels staat geen maximum om te kopen, dus zet die 5 als constante met een comment dat het een aanname is. De tooltip van een gekochte dag noemt netto uit de winstuitkering, zoals nu.

### 7. Auto, Pensioen, Huis en Studieschuld

| Pagina | Kaart | id | Wordt | Vraag |
|---|---|---|---|---|
| Auto | Looptijd | `loop` A | `UnitGrid`, een rij per jaar | Hoe ver zijn we in het contract? |
| Km | Tegen de richtlijn | `km` A | `LineArea`, één kaart in plaats van twee | Rijd ik onder de richtlijn, en houd ik dat vol? |
| Laden | Thuisladen | `laden` A | `Columns` met de vergoeding als lijn, één kaart in plaats van drie | Verdien ik aan thuisladen? |
| Stoppen | Stoppen | `stop` A | `LineArea` met een schuif over de maanden | Wat kost het als ik vertrek, en wanneer is het nul? |
| Stoppen | Waar dat van komt | `stopw` A | `Treemap` | Welk deel weegt het zwaarst? |
| Pensioen | Inleg per jaar | `inleg` A | Van salaris via grondslag naar inleg, één kaart in plaats van twee | Wat gaat erin? |
| Pensioen | Bijspaarruimte | `bij` A | Een vat, het grote getal is wat er nog bij kan | Wat kan er nog bij? |
| Pensioen | Als je overlijdt | `over` A | Gestapeld bedrag per jaar, per kind apart | Is mijn partner goed verzorgd? |
| Huis | Hypotheek en waarde | `aflos2` A | `LineArea`: de ruimte tussen waarde en schuld, één kaart in plaats van drie | Hoe snel loopt de hypotheek af, en wat is de overwaarde? |
| Huis | Rente opnieuw vast | `vast` A | `DivergingBars` rond wat je nu betaalt | Wat als de rente dan hoger is? |
| Studieschuld | Houden of aflossen | `houden` A | De twee lijnen van nu, met het verschil als haak | Wat levert houden op? |

- **Km:** boven de richtlijn is het getal `--danger` met "boven de richtlijn", en kleurt het vlak mee. De stand en het jaartempo staan in de tooltip van "nu".
- **Laden:** de vergoeding kan per maand verschillen, dus de lijn is per kolom. Kost stroom meer dan de vergoeding, dan steekt het verschil er in `--danger` bovenuit. De lopende maand krijgt een stippelrand.
- **Stoppen:** `vertrek()` geeft al een reeks per maand. De schuif loopt daarover, en "Waar dat van komt" beweegt mee met de gekozen maand. Ontbreekt de prijs van de auto, dan blijft de melding met de link naar je profiel.
- **Inleg:** doe je zelf niet mee, dan is de onderste balk helemaal van de werkgever. Netto en bruto van jouw deel staan in de `i`.
- **Als je overlijdt:** het grote bedrag is partnerpensioen plus ANW-hiaat. Kijk in `Nabestaande` en `lib/pension.ts` of die twee tegelijk en even lang lopen. Zo niet, tel ze dan niet op en laat ze naast elkaar staan, en meld dat.
- **Hypotheek en waarde:** "+ Waarde" blijft als actie, met de lijst waarden. Rente, resterende termijnen en de verdeling rente en aflossing van deze maand komen in de tooltips. Is de schuld hoger dan de waarde, dan kleurt de ruimte rood. Zonder bekende waarde staat alleen de schuldlijn er.
- **Rente opnieuw vast:** de schuld van dat moment en de resterende jaren komen in de `i`.
- **Houden of aflossen:** rendement, inkomensgroei en box 3 blijven te kiezen, nu achter de `i`. Is aflossen beter, dan zegt de kop dat.

## Klaar als

- [ ] `scripts/check.sh` groen in beide repo's, en `npm run e2e` vanuit `yoim-ds`.
- [ ] Elke kaart uit de tabellen staat er in de gekozen variant, en elke kaart die er niet in staat is ongewijzigd.
- [ ] De bedragen zijn gelijk aan die van voor de wijziging, met dezelfde seed. Vergelijk per pagina de oude en nieuwe koppen en tooltips.
- [ ] Telefoon 390, desktop 1280 en 1440, licht en donker: niets afgeknipt, geen labels over elkaar, geen horizontale scroll.
- [ ] Elke actie van nu werkt nog: toevoegen, wijzigen, weghalen, jaar en maand kiezen, en als meekijker alleen lezen.
- [ ] Lege en scheve staten nagekeken: geen loonstrook, geen huis, geen skins, lening afgelost, verlies in plaats van winst, aflossen beter dan houden.
- [ ] Elke afgeronde waarde heeft een tooltip, met muis, tik en toetsenbord.
- [ ] De beweging speelt één keer per kaart, een keuze beweegt alleen wat verandert, slepen loopt niet achter, en met "minder beweging" staat alles stil.
- [ ] Het skeleton verspringt niet als de pagina binnenkomt.
- [ ] Geen uitlegzinnen meer onder kaarten, hooguit één oranje ding per kaart, geen em- of en-dashes.

Sluit af met een lijst van wat je anders deed dan het ontwerp, en waarom.
