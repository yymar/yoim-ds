# mone.yymar, ontwerp ronde 2

Open `Kaarten.html` via een lokale server (`npx serve`). "Kaarten kiezen" toont de varianten, "Hele pagina" telefoon en desktop. De geometrie per kaart staat in `r1.js` en `r2.js`, te vinden op de id.

- Het voorstel is steeds variant A. Kiest Yoran anders, dan geeft hij dat door via "Kopieer keuzes".
- Neem de code niet over: het is een schets. Bedragen zijn die van de seed op 22 december 2026, de skinlijn is geschetst. Daan, Mats en Sanne zijn voorbeelddata. Imke heet in de seed Noor; de naam komt altijd uit de data, zet hem nergens vast.
- Geen schemawijziging. Wat "nieuw" is, is een optelling of vergelijking van wat er al is, als pure functie in `lib/` met tests.
- Gestippeld betekent overal hetzelfde: verwacht, of niet meegeteld.
- Hooguit één oranje ding per kaart. Tooltip: wanneer, hoeveel, ten opzichte van wat.
- Beweging en tooltips zoals in ronde 1 (`Reveal`, `TipLayer`). Elk skeleton volgt de nieuwe vorm.

**Naar `@yoim/ds`** (meer apps kunnen ze gebruiken): `BalanceColumns` en `BalanceBars`, `PayPath` (trap over echte tijd, vol en gestippeld), `StepArc` (boog in treden), `ChoiceBars` (rijen met een verschil waaruit je kiest), `UsedBars` (twee balken met een streepje), `ZoomBars` (balk met een uitvergroot deel) en gestapelde vlakken in `LineArea`. `MonthStack` is `Columns` met lagen. `NextAction`, `RspPath`, `YearSplit` en `ItemTiles` blijven in de app.

## Vermogen

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Bezit en schuld | `vstand` | Naast elkaar, met het gat | Wat bezit ik, wat schuld ik, en waar staat het? | `vermogenData`, `balans`. Rekeningen klapt open naar `v.rekeningen`; vervangt `Balans`, "Waar het staat" en "Rekeningen". Is bezit groter dan schuld, dan staat het gestippelde vak op de schuldkolom en is netto positief. |
| Rendement tegen rente | `vwerk` | Twee balken | Mag die schuld blijven staan? | `v.rendement`, `duo.rente_pct`; het houden-getal is dat van Studieschuld. Is het rendement lager dan de rente, dan is de balk `--danger`. Zonder rendement vervalt de kaart. |
| Het huis | `vhuis` | Kaart in stippellijn | En het huis dan? | `huisData`: waarde min schuld. Telt nergens mee. De zin onder de paginatitel vervalt. |

## Salaris

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Imke nu | `nmeter` | Boog in treden | Waar staat Imke in haar schaal, en wat verdient ze? | `partnerCao`: `path[0]`, `ladder`, `ipAmount`. "Tot trede 8" is het maximum bij de tabel van nu. Zelfde maat en opbouw als de RSP-meter; bij voorkeur één component met `steps`. |
| Wat erbij komt | `nkomt` | Trap over de tijd | Wanneer gaat haar salaris omhoog, en waardoor? | `path` tot en met vier jaar vooruit, stroken voor het stuk terug. `known` bepaalt vol of gestippeld, `kind` het rondje. |
| In 2027 | `njaar` | Eén balk | Wat is dat in een heel jaar? | `yearGross(path, jaar)`, gesplitst in salaris, 8% en 8,33%. ORT: som van `irregular` over dit jaar. **Nieuw:** ORT van dit jaar, opgeteld uit haar stroken. |
| Jij nu | `ymeter` | Meter | Waar sta ik in mijn schaal? | Ongewijzigd. |
| Van start tot 100% | `ypad` | Eén pad | Hoe kwam ik hier, en hoe gaat het verder? | `salary_event` voor het verleden, `project` met de laatste beoordeling voor daarna. Vervangt "Sinds de start" en "Op de B/C-lijn". |

## Overzicht

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Nu te doen | `nu` | Eén ding, één knop | Wat is vandaag het ene ding om te weten? | `kansen(w, nu)` plus de voorlopige aanslag. Pure functie `nextAction` in `lib/` met tests: eerst wat binnen 30 dagen vervalt, dan het hoogste bedrag, dan het eerstvolgende moment. Verlof (uren) en vertrekkosten doen niet mee op bedrag. Tel bruto en netto nooit op. Vervangt Kansen. |
| Vermogen | `ovm` | Twee balken met het gat | Hoe sta ik ervoor? | `balans`. Hele kaart is een link. |
| Komende 12 maanden | `ojaar` | Jaar, dan later | Wat komt eraan, dit jaar en daarna? | `prognose` en de momenten van `WatKomtEr`. Een moment binnen twaalf maanden staat op de lijn, een later moment in "Daarna", nooit allebei. Vervangt "Wat komt er". |

## Volgend huis

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Binnen bereik | `hsom` | De som als balk | Wat kunnen we kopen, en waar komt dat geld vandaan? | `byRate[i].keep` en `pot`. Koopprijs = hypotheek + pot min kosten. Is de pot kleiner dan de kosten, toon dan alleen de melding die er nu is. Vervangt "De pot". |
| Rente | `hrente` | Kies op verschil | Hoeveel wil de bank lenen, en wat doet de rente? | `byRate`: `max`, `price` en de maandlast. `?rente=` blijft werken; een andere waarde komt als vijfde rij. De keuze geldt voor de hele pagina. **Nieuw:** vier koopprijzen naast elkaar; de app rekent ze al uit. |
| Als we wachten | `hgroei` | Kies een jaar | Loont het om te wachten? | `byRate[i].years`. |
| Studieschuld | `hstudie` | Eén antwoord, twee redenen | Eerst de studieschuld aflossen? | `payoff.price` min `keep.price`, en het getal van `houden.tsx` met de standaardaannames. Eén gedeelde kaart voor Volgend huis en Studieschuld. |

## Vooruit

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Als je elk jaar scoort | `vpad` | Eén lijn, jouw keuze | Wanneer haal ik 100%, en wat verdien ik dan? | `project` per beoordeling. `?s=`, `?mc=` en `?reeks=` blijven werken; een eigen reeks is een vierde keuze. Vervangt "100% bereikt in", "RSP-pad" en "Salaris per jaar". |
| Promotie | `vpromo` | Naast gewoon wachten | Levert promotie nu iets op? | `promotie(w)` tegenover `project` bij de laatste beoordeling. Is promotie negatief, dan is het getal `--danger`. Schaal en datum blijven te wijzigen. |

## Auto

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Kost | `akost` | Met laden eraf | Wat kost de auto mij netto per maand? | `s.net`. Laadregel: gemiddelde van `chargingMargin` over de afgelopen twaalf maanden; negatief wordt "kost extra" in `--danger`. **Nieuw:** € 14 per maand: het gemiddelde van de laadmarge tot nu toe. |
| Gebruik | `agebruik` | Tijd tegen kilometers | Rijd ik te veel, voor hoe ver we zijn? | `w.car.summary`, km-stand en de richtlijn. Streepje is het deel van de looptijd. Vervangt "Looptijd" en "Kilometers". |
| Thuisladen | `alaad` | Alleen de marge | Verdien ik aan thuisladen? | `chargingMargin` per maand, laatste zes. Een negatieve maand staat onder de nullijn in `--danger`. |
| Vertrek | `astop` | Gestapeld aflopend | Wat kost het als ik stop, en waardoor? | `vertrek(w, nu, maanden)`, de reeks die er al is. Zonder leaseprijs blijft de huidige melding. Vervangt "Stoppen" en "Waar dat van komt". |

## Skins

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Totaal | `stot` | Lijn met vandaag eronder | Zijn ze meer waard dan ik betaalde, en wat deed vandaag? | Skinwaarde per dag en `skinTotals`. Tooltip per dag: waarde, verschil met de dag ervoor en met betaald. Vervangt "Per dag" op Skins; wordt `dagkalender.tsx` daarna nergens meer gebruikt, haal hem dan weg. |
| Skins | `slijst` | Winst sinds aankoop | Welke doet het goed? | Waarde min `buy_price`. Een maand geleden in de tooltip. |
| Alles bij elkaar | `scs` | Regel die opent | Heeft het handelen geld opgeleverd? | Zoals nu. De overboekingen, met weghalen, zitten in de geopende staat. |

## Stroken Imke

| Kaart | id | Voorstel | Vraag | Data en regels |
|---|---|---|---|---|
| Uitbetaald | `nuit` | Kolom in lagen, tik een maand | Wat kwam er binnen, en waarom scheelt het per maand? | `partner_payslip`: run 1 en run 2 van dezelfde maand samen. Netto splitsen: gewone maand is het salaris, wat run 1 meer heeft is extra; run 2 is `net` (ORT) en `allowance` (km). Weghalen van een strook vanaf de gekozen maand. |
| 2026 t/m november | `nbleef` | Waterval | Wat bleef er van bruto over? | `PerJaar` zoals nu. "Naast elkaar" vervalt. |

## Klein herstel

Pagina's die blijven, met deze reparaties.

**Belasting**
- “€ 3.442” steekt rechts over de rand van de kaart. Laatste label rechts uitlijnen op de grafiek.
- Desktop: rechts blijft leeg onder Aftrek. Brieven naar rechts, onder Aftrek.

**Beleggen**
- “ingelegd € 9.700” ligt door de lijn heen. Label onder de inleglijn, rechts, met lucht eronder.
- Alle posities zijn even donkergroen, ook als de een 7% doet en de ander 12%. Tint naar resultaat: licht bij weinig, vol vanaf 15%.
- Telefoon: “MSCI E…” en “+€ 117, +…” afgekapt. Smal vlak: alleen naam en bedrag, resultaat in de tooltip.
- Desktop: rechts staat alleen een regel Skins. Posities naar rechts, Skins eronder.

**Studieschuld**
- 137k en 102k staan buiten de grafiek, tegen de kaartrand. Rechts 44 px ruimte in de grafiek voor de eindwaarden.
- Houden staat hier en bij Volgend huis, zonder verwijzing. Dezelfde kaart “Eén antwoord, twee redenen” boven de grafiek.

**Dit huis**
- Op Dit huis en Volgend huis begint de eerste kaart 24 px lager dan op de andere pagina’s. Dezelfde afstand onder de subnavigatie.
- De regel “schuld, per maand, rente, vast t/m” is een zin vol getallen. Naar de tooltip van de schuldlijn.

**Verlof en Auto**
- De schuif heeft de donkere standaardbalk van de browser. Eigen spoor in --border-strong met een witte knop en oranje rand, zoals in ronde 1.

**Loonstroken Yoran**
- De stippellijn staat op de laatste maand. Bij Imke was dat november met eindejaarsuitkering, dus op € 3.738. De lijn is de laatste gewone maand, zonder extra’s.

**Overal**
- Labels die op een lijn liggen (km 150k en 103k, betaald € 660). Een label ligt nooit op een lijn: erboven, eronder of buiten de grafiek.
- Lichte tekst in --text-subtle (Naast elkaar). Tekst altijd minstens in --text-muted.
