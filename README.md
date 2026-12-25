# @yoim/ds

Eén waarheid voor look en feel én voor inloggen, voor alle yoim-apps
(yoim.nl, weekl.yoim.nl, energ.yoim.nl, home.yoim.nl). Bronbestanden, geen
build: de app compileert de TypeScript en CSS zelf.

## Gebruiken in een app

```bash
npm i github:yymar/yoim-ds#v0.5.6
```

```ts
// next.config.ts
const nextConfig: NextConfig = { transpilePackages: ['@yoim/ds'] }
```

```css
/* app/globals.css */
@import "tailwindcss";

/* Verplicht. Tailwind v4 scant node_modules niet, en de componenten hieronder
   staan daar. Zonder deze regel komen de tokens en het glas wel door, maar
   worden de utility-klassen uit dit pakket nooit gegenereerd en valt de layout
   van het inlogscherm plat. */
@source "../node_modules/@yoim/ds";

@import "@yoim/ds/styles/tokens.css";
@import "@yoim/ds/styles/glas.css";
@import "@yoim/ds/styles/skeleton.css";
/* Alleen in een app die de auto als studio-render toont (energ): */
@import "@yoim/ds/styles/studio.css";
/* Alleen in een app met een scene en het ronde menu (home): */
@import "@yoim/ds/styles/radiaal.css";
```

```bash
# .env: alleen op Vercel invullen, lokaal leeg laten. Hiermee geldt de
# sessiecookie voor alle subdomeinen en log je één keer in voor yoim.nl,
# weekl.yoim.nl, energ.yoim.nl en home.yoim.nl samen.
NEXT_PUBLIC_COOKIE_DOMEIN=.yoim.nl
```

```ts
// proxy.ts: de functie uit het pakket, de matcher blijft hier omdat Next die
// statisch uit dit bestand leest.
export { proxy } from '@yoim/ds/auth/proxy'
export const config = { matcher: ['/((?!api/|_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'] }
```

```ts
// lib/supabase/server.ts en client.ts: wikkel met je eigen Database-type en
// eventueel schema.
import { createServerSupabase } from '@yoim/ds/auth/server'
export const createClient = () => createServerSupabase<Database>('energy')
```

```ts
// app/auth/callback/route.ts, afgewezen/route.ts en uitloggen/route.ts: de
// routes van de inloglaag, elk één regel.
export { GET } from '@yoim/ds/auth/callback'
export { GET } from '@yoim/ds/auth/afgewezen'
export { POST } from '@yoim/ds/auth/uitloggen'
```

```tsx
// app/auth/login/page.tsx
import { InlogPagina } from '@yoim/ds/components/inlog-pagina'
export default async function Login(props: PageProps<'/auth/login'>) {
  const { fout } = await props.searchParams
  return <InlogPagina fout={typeof fout === 'string' ? fout : undefined} host="energ.yoim.nl" />
}
```

## Wat erin zit

- `styles/tokens.css`: kleuren (licht en donker), typografie, maten, motion,
  glas-tokens, `color-scheme` per thema, de Tailwind `@theme`, de utility
  `.veldtekst` voor invoervelden, en de varianten `breed:` en `plannen:`.
- `styles/glas.css`: `.glas`, `.glas-dun`, `.glas-dik`, `.sheen`, `.kaart`,
  `.rij`, `.kop`, `.groepkop`, `.schermkolom`, `.vastekop`, `.postertray`, `.overlay`,
  `.avatar-link` (een ronde focusring om een avatar als link), `.segment` en
  `.segment-*` (de vorm van `SegmentedChoice`), en de
  basisregels voor body, focus en selectie, en de scrollbalken in het thema
  (`.scroll-hoeken` voor een scrollcontainer tegen afgeronde hoeken). Ook de
  vormen van `Navigation` (`.navigation`, `.nav-rechts`, `.nav-*`): op de
  telefoon een capsule onderaan, vanaf `--bp-breed` twee capsules in de
  bovenhoeken. Een `.schermkolom` begint daar vanzelf onder de capsules
  (`padding-top: var(--nav-boven)` zodra er een `.navigation` op de pagina
  staat); een eigen eerste vlak geef je die padding zelf.
  Met één route staat er op de telefoon geen capsule onderaan (de `<nav>` krijgt
  `data-enkel`) en op desktop links alleen het merk. Reken de ruimte onder de
  inhoud daarom met `--nav-onder`, wat de capsule onderaan inneemt (0 vanaf
  `--bp-breed` en met één route), bijvoorbeeld
  `--onder-ruimte: calc(var(--nav-onder) + 2.5rem)`. Voor iets anders dat moet
  wijken: `:root:has(.navigation[data-enkel])`.
  Met twee of meer routes klapt de capsule op de telefoon in tot iconen zodra
  de pagina voorbij 40px gescrold is, en weer uit onder 12px. De `<nav>` krijgt
  dan `data-ingeklapt` en `<html>` krijgt `data-nav-ingeklapt`; op de telefoon
  is `--nav-nu` dan `--nav-h-klein` en `--nav-zak` (anders 0) wat de bovenkant
  van de capsule zakt. Chrome die op de capsule staat, zakt mee met
  `transform: translateY(var(--nav-zak))`. `--nav-onder` blijft de uitgeklapte
  maat, zodat de inhoud tijdens het scrollen niet verspringt. Uitzetten:
  `collapseOnScroll={false}`. Voor een kop die op hetzelfde moment wisselt:
  `useScrolled()` uit `components/navigation`, met dezelfde luisteraar.
- `styles/studio.css` (los te importeren): de auto als studio-render, de
  hero van energ /baymax, ontworpen in Claude Design. Tokens `--studio-spot`,
  `--studio-vloer`, `--studio-vloer-glans`, `--studio-laad`, `--studio-glans`
  (kleuren, licht en donker zoals `tokens.css`: systeem of `data-thema`) en
  `--studio-weg`, `--studio-slaap` (hoe ver de auto dimt, 0 tot 1; slapen dimt
  bijna niet). Klassen `.yoimStudio` (de laag, `position: absolute; inset: 0`),
  daarin `.yoimStudioSpot`, `.yoimStudioVloer`, `.yoimStudioVak` (het
  parkeervak), `.yoimStudioAuto` (de `<picture>` van de auto zonder licht),
  `.yoimStudioGlans.yoimStudioAuto` (met de render als `mask-image`), het licht
  als `<picture>` op zwart met `.yoimStudioAuto yoimStudioLicht` plus
  `.yoimStudioLichtDag` (lichtbalk en achterlichten) of `.yoimStudioLichtVol`
  (daarbij de koplampen), de inrij-video `.yoimStudioRit.yoimStudioAuto`, de
  rij-loop `.yoimStudioRijdt.yoimStudioAuto`, de laadkabel
  `.yoimStudioKabel.yoimStudioAuto` (met alpha, normaal) en het ledje van de
  poort `.yoimStudioLed.yoimStudioAuto` (op zwart, screen). Volgorde: auto,
  licht, kabel, led. Alles met `.yoimStudioAuto` krijgt de plaats en maat van
  de auto.
  - Het licht ligt met `mix-blend-mode: screen` over de auto. Dat mengt alleen
    met wat in dezelfde stacking context ligt, dus tussen de studio en de
    achtergrond van de pagina geen `z-index`, `isolation`, `opacity`,
    `transform`, `filter` of `will-change`; anders tekent het zwart als
    rechthoek.
  - Een voorouder krijgt `data-toestand`: `thuis` (dag-licht), `laadt`
    (dag-licht, een groene vloer die ademt, de kabel en een ademend ledje),
    `slaapt` (lichten uit, geen glans), `weg` (grijs, parkeervak), `rijdt` (de
    rij-loop), `los` (niet gekoppeld, 22%); buiten thuis en laadt zijn de
    lichten uit.
  - `data-kabel` op `.yoimStudio`: de kabel zit erin maar hij laadt niet. Dan
    staat de kabel er bij `thuis` en `slaapt`, en brandt het ledje thuis zacht
    (35%). Bij `laadt` is hij niet nodig. Geef de kabel en het ledje alleen als
    ze te zien zijn, dan laden ze ook alleen dan.
  - De rij-loop: een `<video>` met alpha, `autoplay`, `muted`, `loop`,
    `playsInline`, `width` en `height`, en een `poster` met het eerste beeld.
    Alleen zichtbaar bij `rijdt`, en zodra hij er is vervangt hij de
    stilstaande auto, het licht en de glans. Per thema een eigen video; de app
    kiest. Met `prefers-reduced-motion` of Save-Data geen `src`, dan staat de
    poster stil. Een masker dooft links en rechts de strepen uit; de buitenste
    3% van de video is helemaal uit, dus de app mag aan elke kant tot 3% van
    de video afknippen zonder dat de strepen hard ophouden.
  - Welkom: de auto komt in 0,4 s aanzetten (vanaf opacity 0,01, dus meteen
    LCP) met vol licht, dat daarna in 600 ms overgaat in dag.
  - `data-knipper` op `.yoimStudio` of een voorouder: twee flitsen van vol,
    dan terug naar dag (1 s). Haal hem weg op `animationend`; opnieuw is
    weghalen en weer zetten.
  - De video: geef de `<video>` `width` en `height` (de verhouding voordat er
    metadata is). `data-rit="speelt"` op een voorouder zolang hij speelt (dan
    staat alleen de video er), op `ended` `data-rit="klaar"` en zo laten: de
    video vervaagt boven de stilstaande auto met vol licht, wat hetzelfde
    beeld is, en vol gaat over in dag.
  - De glans glijdt om de 11 s. Met `prefers-reduced-motion` geen welkom,
    knipper, video of glans: alles staat stil op dag-licht, en het ledje
    brandt. Plaats en maat van
    de lagen zet de app zelf.
- `styles/skeleton.css`: laden (zie Laden hieronder). Tokens
  `--skeleton-fill`, `--skeleton-fill-canvas`, `--skeleton-fill-glass`,
  `--skeleton-line` (licht, donker en per `data-thema`), `--skeleton-pulse`,
  `--skeleton-ease`, `--skeleton-delay`, `--skeleton-reveal`; de klok
  (`@property --skeleton-tone`, een pulse op `<html>` zolang er een
  `[data-skeleton]` staat); de klassen `.skeleton-bone`, `.skeleton-line`,
  `.skeleton-circle`, `.skeleton-button`, `.skeleton-image`, `.skeleton-row`,
  `.skeleton-card`, `.skeleton-card-body`, `.skeleton-chart`,
  `.skeleton-calendar`, `.skeleton-page`, `.skeleton-reveal` en
  `.skeleton-stale`. Elke app importeert hem.
- `components/skeleton`: de bouwstenen van een skeleton, server components
  (geen `'use client'`), dus ook in `loading.tsx` en als Suspense-fallback.

  | Component | Props | Wat |
  | --- | --- | --- |
  | `Skeleton` | `width`, `height`, `radius` (`sm` `md` `lg` `xl` `capsule` `full` `none`), `className`, `style` | een vlak |
  | `SkeletonLine` | `size` (`title` `heading` `lead` `body` `small` `caption` `nav`) of `fontSize` + `lineHeight` (px), `width` (getal = %, of `'12ch'`), `variant` | een regel tekst: zo hoog als de regel, het vlak zo hoog als de letters |
  | `SkeletonNumber` | `fontSize`, `lineHeight`, `width` | een groot cijfer, met hoekjes |
  | `SkeletonCircle` | `size` | avatar, icoon, bolletje |
  | `SkeletonButton` | `width`, `height` | capsule |
  | `SkeletonImage` | `width`, `height` (intrinsiek), `radius` | vlak met de verhouding van het beeld |
  | `SkeletonGroupHead` | `title` (vaste tekst), `titleWidth`, `value` (node, of een breedte als string die met een cijfer begint) | de `.groepkop` |
  | `SkeletonRow` | `index`, `leading`, `leadingSize`, `lines`, `title`, `subtitle`, `trailing`, `trailingWidth`, `minHeight`, `padding` (`rij` of `none`), `gap` | een echte `.rij` |
  | `SkeletonCard` | `title`, `titleWidth`, `value`, `rows` + `row`, of `children` (inhoudkaart, p-5), `height`, `padding`, `className` (op de `.kaart`), `area` (`data-vak`), `slot` | groepkop plus kaart, `aria-busy` |
  | `SkeletonChart` | `height`, `xLabels`, `yLabels` | rustig vlak met as en hulplijnen |
  | `SkeletonCalendar` | `columns`, `rows`, `weekdays`, `cellHeight`, `gap` | raster met dagen |
  | `PageSkeleton` | `as`, `className` (de klassen van de echte pagina), `label`, `style` | `aria-busy`, één statusregel |

  `skeletonWidth(index, shift)` geeft per index een breedte in procent (44 tot
  76) die op server en client gelijk is.
- `auth/`: `proxy`, `createServerSupabase`, `createBrowserSupabase`,
  `cookieOptions`, `inlog-fout`, `moment`, en de routes `callback` (met
  `safeNextPath`), `afgewezen` (met `shouldReject`) en `uitloggen`.
- `components/`: `InlogPagina`, `InlogTray`, `GoogleKnop`, `Klok`, `Merk`,
  `LeegStaat` (`leeg-staat`), `FoutScherm` (`fout-scherm`), `Navigation` en `ThemeChoice` (`navigation`), `StatusLine`
  (`status-line`), `Bar` (`bar`), `DonutList` (`donut-list`), `Amount`
  (`amount`), `SegmentedChoice` en het type `SegmentedOption`
  (`segmented-choice`). Iconen zijn lucide: `lucide-react` is een peer
  dependency, en een icoon geef je mee als element (`icon={<Wallet />}`).

  `SegmentedChoice` is een keuze uit twee tot vier als segmenten in een
  capsule, met een plaatje dat onder de gekozen optie meeglijdt. Een optie
  heeft een `icon`, of met `color` en `initial` een avatar; met `iconOnly`
  alleen het icoon. `description` staat eronder (of met
  `descriptionPlacement="above"` erboven) en wordt voorgelezen als hij
  verandert. `renderSelectedIcon` geeft de gekozen optie een ander icoon.
  `ThemeChoice` is er een dunne laag omheen.

  `Navigation` en `ThemeChoice` hebben met `lang="en"` Engelse vaste labels en tooltips; de
  namen van de routes geeft de app zelf. `status` zet iets kleins links in de rechter capsule; op
  de telefoon is die er niet, dus daar toont de app het zelf in de pagina.

  ```tsx
  import { SegmentedChoice } from '@yoim/ds/components/segmented-choice'

  <SegmentedChoice
    label="Wie kookt"
    options={[
      { id: 'yoran', label: 'Yoran', color: 'var(--member-yoran)', initial: 'Y' },
      { id: 'imke', label: 'Imke', color: 'var(--member-imke)', initial: 'I' },
      { id: 'auto', label: 'Automatisch', icon: <Sparkles size={16} /> },
    ]}
    value={kok}
    onChange={setKok}
  />
  ```
- `FoutScherm` is de hele `error.tsx` (en de body van `global-error.tsx`): LeegStaat
  met de stille knop Opnieuw proberen, gecentreerd in een `.schermkolom`. `kop` en
  `tekst` hebben een standaard voor een haperende database.

  ```tsx
  'use client'
  import { FoutScherm } from '@yoim/ds/components/fout-scherm'
  export default function Fout({ retry }: { retry: () => void }) {
    return <FoutScherm retry={retry} />
  }
  ```
- `money.ts`: `formatAmount` (`−€ 42,18`, `+€ 2.400,00`), `barState` (binnen,
  bijna, over; precies op het budget is binnen) en `heatLevel` (terciles van
  de dagen met uitgaven).
- `thema.ts`: `SURFACE`, `THEMA_SCRIPT`, `THEMA_SLEUTEL`, `themeTip`,
  `nextTheme`, `subscribeDark`, en de keuze als store: `chooseTheme`,
  `chosenTheme` en `subscribeTheme`, voor
  `useSyncExternalStore(subscribeTheme, chosenTheme, () => 'systeem')`.
  De balk boven de app (`theme-color`) volgt de keuze, niet alleen het
  apparaat. Daarvoor zet de app in zijn root-layout twee kleuren, een per
  `prefers-color-scheme`, en `THEMA_SCRIPT` in de `<head>`:

  ```ts
  export const viewport: Viewport = {
    themeColor: [
      { media: '(prefers-color-scheme: light)', color: SURFACE.licht },
      { media: '(prefers-color-scheme: dark)', color: SURFACE.donker },
    ],
  }
  ```

  Bij een keuze krijgt de meta van dat thema `media="all"` en de andere
  `media="not all"`; bij Systeem komt de oorspronkelijke `media` terug
  (`themeColorMedia`). Een enkele `themeColor` zonder `media`, zoals op het
  inlogscherm dat het uur volgt, blijft zoals hij is.
- `scroll.ts`: de stand waarop de capsule inklapt, `nextScrolled` (de
  drempels als pure functie) en de store `subscribeScrolled`/`isScrolled`.
- `week.ts`: de week van dit huishouden, zaterdag tot en met vrijdag. Zit hier
  en niet in een app omdat weekl.yoim.nl en de hub op yoim.nl allebei dezelfde
  week moeten tonen; twee kopieen lopen uit elkaar.
- Het ronde menu en de stip van een scene (home.yoim), ontworpen in Claude
  Design (`design/home.yoim/`). De CSS staat in `styles/radiaal.css` (los te
  importeren), de meetkunde in `radial.ts`: `arcValue` en `arcAngle` (de boog,
  met de opening onderaan: links van het midden klemt naar 1, rechts naar
  100), `wheelColor` en `wheelPoint` (het wiel), `arcKey` en `wheelKey` (de
  pijltoetsen), `ringAngle` (waar knop i van n staat), `tint` en `hueName`.
  Alles staat rond 0,0: de app zet het menu in een anker zonder maat op de plek
  van het apparaat.

  | Component | Props | Wat |
  | --- | --- | --- |
  | `RadialMenu` (`radial-menu`) | `label`, `name`, `status`, `notice`, `link`, `center` (`on`, `icon`, `label`, `disabled`, `onToggle`), `buttons`, `layer` (`buttons`, `center`, `radius`, `onBack`), `details`, `members`, `membersLabel`, `member`, `onMember`, `onClose`, `children` | schijf van 224 px (`.glas-dik`), midden, knoppen op de ring, naamkaartje (`.glas-dun`) met staat, melding, `details` en leden. `children` staat op elke laag (de boog), `buttons` op de ring. `layer` is een tweede laag (kleurenwiel, afstandsbediening) met "terug" in de opening van de boog. Escape gaat eerst terug uit de laag en sluit daarna, tenzij iets de toets al afhandelde (`preventDefault`) |
  | `ArcSlider` (`arc-slider`) | `value`, `onChange`, `onCommit`, `min` (1), `max` (100), `step` (1), `keyStep` (5), `format`, `readout`, `ghost`, `marker`, `readOnly`, `fill`, `disabled`, `label` | de boog, `role="slider"` met `format` als `aria-valuetext`. `marker` is een streepje op een tweede waarde, `readOnly` een dunne boog zonder duim (`role="img"`), `fill={false}` het spoor zonder vulling |
  | `ColorWheel` (`color-wheel`) | `hue` (0 tot 360), `saturation` (0 tot 100), `onChange`, `onCommit`, `ghost`, `disabled`, `label` | tint rond, verzadiging van midden naar rand; pijlen links en rechts tint (10°), omhoog en omlaag verzadiging (5%) |
  | `Swatch` (`swatch`) | `color`, `selected`, `label`, `onSelect`, `angle`, `disabled` | een kleurvlak in een `.radiaal-knop` op de ring |
  | `NowPlaying` (`now-playing`) | `title`, `subtitle`, `cover`, `icon` | wat er speelt, in `details`: hoes van 40 px, titel en ondertitel met een ellips |
  | `PillRow` (`pill-row`) | `label`, `options`, `value`, `onChange`, `disabled` | een kleine keuze in `details`: het label erboven, de keuzes in één baan (`.radiaal-lid`, 28 px hoog) |
  | `PeekCard` (`peek-card`) | `title`, `value`, `line`, `alert`, `unavailable`, `onClose`, `children` | een kaartje (`.glas-dik`) 22 px onder de stip voor wat je alleen bekijkt; als kinderen een `Bar` en een link |
  | `Hotspot` (`hotspot`) | `on`, `glow`, `pending`, `unavailable`, `open`, `dim` en alles van een `<button>` | de stip op een apparaat |

  Slepen rendert niet per frame: boog en wiel zetten hun stand als
  CSS-variabele in een `requestAnimationFrame` en roepen daar ook `onChange`;
  `onCommit` komt bij loslaten met de laatste waarde. Tijdens het slepen staat
  `data-sleep` op de boog of het wiel en dimt de rest via `:has()` naar .28.
  Duim en wiel bewegen met `transform`; de vulling van de boog met
  `stroke-dasharray`, het enige wat per frame verft. De meetkunde gaat uit van
  een bereik (`ArcRange`: `min`, `max`, `step`); `snap` legt een waarde op de
  stap.
- Grafieken, ontworpen in Claude Design voor mone.yymar (`design/mone.yymar/`).
  De CSS staat in `styles/grafiek.css` (los te importeren): tooltip (`.tip`),
  `.info-knop` en `.info-uitleg`, `.arcering` (verwacht of niet van jou), de
  beweging bij in beeld komen en de overgang bij een keuze. Het rekenwerk is
  puur: `chart.ts` (`Tone`, `toneFill`, `toneText`, `toneInk`, `toneStroke`,
  `toneWash`, `tipProps`, `waterfallLayout`, `divergingLayout`, `domain`,
  `bands`) en `treemap.ts` (`treemap`, squarified, in fracties van 0 tot 1).

  Props zijn data; kleur is een rol, `tone`: `accent`, `ink`, `muted`, `soft`,
  `success`, `danger`, `expected` (gearceerd of gestippeld). Oranje is per kaart
  hooguit één ding. Vormen zijn HTML met percentages; alleen een lijn is svg die
  meerekt, labels staan als HTML erboven. Een tooltip is `wanneer|hoeveel|ten
  opzichte van wat` en komt van `TipLayer`, een keer in de layout.

  | Component | Props | Wat |
  | --- | --- | --- |
  | `TipLayer` (`tip-layer`) | geen | de tooltip voor elk `[data-tip]`, met hover, focus en tik |
  | `InfoButton` (`info-button`) | `label`, `children` | een i-knop met de uitleg in een popover, voor wat niet op de kaart past |
  | `Reveal` (`reveal`) | alles van een `<div>` | speelt de beweging af als het in beeld komt; zonder JS of met minder beweging staat alles er gewoon |
  | `Columns` (`columns`) | `columns` (`label`, `segments`, `top`, `note`, `reference`, `missing`, `dashed`, `strong`), `height`, `max`, `shape` (`bar`, `step`), `reference`, `referenceLabel`, `referenceTone`, `referenceDashed`, `selected`, `onSelect` | kolommen in gestapelde segmenten; met `onSelect` is elke kolom een knop, pijltjes kiezen |
  | `Waterfall` (`waterfall`) | `items` (`label`, `kind`, `value`, `valueLabel`, `tone`, `tip`), `height` | van een totaal via erbij en eraf naar het volgende totaal |
  | `DivergingBars` (`diverging-bars`) | `rows` (`label`, `value`, `valueLabel`, `tone`, `tip`), `labels` (`left`, `above`), `barHeight` | liggende balken links en rechts van nul |
  | `DayBars` (`day-bars`) | `days` (`label`, `value`, `tip`), `height`, `selected`, `onSelect` | een staaf per dag, winst omhoog, verlies omlaag |
  | `Treemap` (`treemap`) | `items` (`label`, `value`, `valueLabel`, `sub`, `tone`, `strength`, `tip`), `height`, `aspect` | vlakken naar grootte; te kleine vlakken tonen geen tekst, smalle geen `sub` |
  | `UnitGrid` (`unit-grid`) | `units` (`state`, `tone`, `fill`, `mark`, `tip`), `columns`, `rowLabels`, `gap`, `radius` | vakjes om te tellen: van elke honderd euro, termijnen, maanden |
  | `Timeline` (`timeline`) | `items` (`title`, `when`, `value`, `note`, `tip`, `href`, `gapBefore`), `tone`, `more` | wat er komt, het eerste punt groot |
  | `YearLine` (`year-line`) | `months`, `moments` (`at`, `label`, `value`, `tone`, `side`, `hollow`, `large`, `icon`, `expected`, `tip`, `href`), `strongMonths` | een jaar op een lijn met momenten; labels die botsen krijgen een eigen regel |
  | `StageTrack` (`stage-track`) | `stages`, `rows` (`label`, `stages`, `value`, `valueTone`, `note`) | rijen met stations: gehaald, nu, open |
  | `LineArea` (`line-area`) | `lines`, `stacks`, `fill` (`above`, `below`), `baseline`, `tips`, `height`, `min`, `max`, `includeZero`, `rules`, `verticals`, `marks`, `notes`, `xLabels` | een of twee lijnen met het vlak ertussen, anders boven en onder, of gestapelde vlakken; tooltips via onzichtbare stroken |
  | `BalanceColumns` (`balance-columns`) | `parts` (`label`, `value`, `tone`, `tip`, `children`), `debt`, `gapLabel`, `gapTip`, `assetsLabel`, `debtLabel`, `height` | bezit en schuld als twee kolommen, het verschil ertussen; een deel met `children` klapt open |
  | `BalanceBars` (`balance-bars`) | `assets`, `debt` (`value`, `label`, `tip`), `gapTip` | bezit en schuld als twee balken op dezelfde schaal |
  | `ArcMeter` (`arc-meter`) | `value`, `steps`, `marks`, `tip`, `center`, `caption`, `start`, `end` | een boog die vol loopt, of in stappen |
  | `StepPath` (`step-path`) | `points` (`at`, `value`, `tone`, `hollow`, `label`, `tip`), `from`, `to`, `now`, `firm`, `height`, `xLabels` | een trap in de tijd: vast tot `firm`, daarna gestippeld |
  | `ChoiceBars` (`choice-bars`) | `rows` (`label`, `value`, `valueLabel`, `tone`, `tip`), `selected`, `onSelect` | liggende balken om uit te kiezen, een radiogroep met pijltjes |
  | `ZoomBar` (`zoom-bar`) | `parts`, `zoom`, `detail` | een balk waarvan één stuk uitvergroot eronder staat |
  | `UsedBars` (`used-bars`) | `rows` (`label`, `text`, `value`, `tone`, `tip`, `expected`, `expectedLabel`, `expectedTip`), `marker` | hoeveel er op is, met wat er nog komt gestippeld en een streep voor nu |
  | `RangeSlider` (`range-slider`) | `min`, `max`, `step`, `value`, `onChange`, `valueText` | een schuif met een eigen spoor en knop (`.schuif`) |

## Laden

Eén manier van laden voor alle apps, ontworpen in Claude Design
(`templates/skeletons/`). Bij twijfel over een maat wint de template.

1. **Wanneer wat.**
   - *Skeleton:* een tab die op data wacht (`loading.tsx`) en een kaart die op
     zijn eigen query wacht (Suspense). Alleen als de vorm vaststaat.
   - *Niets:* wat er misschien niet komt (de foutbalk van energ, `BankNotice`,
     `JointNotice`): `fallback={null}`. Inhoud die al staat en ververst (een
     andere periode, een filter) blijft staan; zet `className="skeleton-stale"`
     en `aria-busy` tijdens de transition, dan dimt hij pas na 150 ms naar 60%.
   - *Inline:* een knop die iets doet houdt zijn breedte, zegt wat hij doet
     ("Ophalen…", "Bezig met inloggen…"), is `disabled` (60%) en krijgt
     `aria-busy`. Nooit een spinner voor een pagina.
2. **De echte layoutklassen, alleen de inhoud is vlak.** Een skeleton gebruikt
   de klassen van de pagina zelf (`schermkolom`, `werkvlak`, `paneel`, `vak`,
   `lijstkolommen`, `plannen`, `zijkolom`, `receptkop`) en de echte `.kaart`,
   `.rij` en `.groepkop`. Zo kloppen breedte, rooster en breekpunten vanzelf.
   Vaste tekst (de paginatitel, "Zet aan om", "Uitgaven", de namen op de hub)
   staat er echt; alleen wat uit de database komt is een vlak.
3. **Precies de maat van wat er komt.** CLS 0. Hoogtes die variëren zijn
   gemeten en staan in de template; bij twijfel liever iets te hoog dan te
   laag. Een beeld krijgt zijn intrinsieke verhouding
   (`SkeletonImage width={1687} height={907}`).
4. **Verschijnen en overnemen.** Het skeleton staat meteen in de layout maar is
   de eerste 150 ms (`--skeleton-delay`) onzichtbaar; daarna een fade van
   200 ms (`--skeleton-reveal`). Wat sneller binnen is, flitst dus nooit. De
   echte inhoud krijgt `.skeleton-reveal`: dezelfde fade, geen sprong.
5. **Eén beweging.** Een pulse in de doorzichtigheid, 1,6 s, `--skeleton-ease`,
   op één klok op `<html>` zolang er een `[data-skeleton]` staat. Een pagina en
   drie kaarten die later binnenkomen lopen in de maat. Geen shimmer (op glas
   leest die als een reflectie, en synchroon over losse blokken kan alleen met
   `background-attachment: fixed`, wat iOS niet doet). `prefers-reduced-motion`
   of `[data-beweging="stil"]`: alles stil op de volle toon, en de fade is 0 ms.
6. **Toegankelijk.** `aria-busy` op het geheel, één `role="status"` sr-only
   "… laden…", elk vlak `aria-hidden`. Een kaart binnen een pagina die al staat
   zegt niets hardop: alleen `aria-busy` op zijn vak.
7. **Licht, donker, glas.** De vulling volgt de ondergrond vanzelf: canvas
   (`--skeleton-fill-canvas`), binnen `.kaart` (`--skeleton-fill`), binnen
   `.glas`, `.glas-dun`, `.glas-dik` (`--skeleton-fill-glass`, een sluier).
   Overschrijven met `data-skeleton-surface="canvas|card|glass"`.

De echte inhoud die een skeleton vervangt krijgt `className="skeleton-reveal"`
en `data-slot` met dezelfde naam als `slot` (of `area`) van het skeleton, voor
de maatcontrole.

## Hover, gekozen en focus nakijken (e2e)

`npm run e2e` logt in op elke app die lokaal draait, volgt alle interne links
vanaf `/`, opent per pagina elke soort sheet of dialoog (`aria-haspopup="dialog"`)
en meet op 390 en 1440 px breed. `npm run e2e -- mone.yoim` doet er een.

```mermaid
flowchart LR
  run[e2e/run.ts] -->|/auth/dev| app[app op localhost]
  app --> pagina[elke pagina en sheet]
  pagina --> vast[vlakken en buren meten]
  pagina --> tab[met Tab langs elke focus]
  vast --> rapport
  tab --> rapport
```

Wat hij meldt:

- **vlak half afgeknipt door ronding**: een hover- of gekozen-vlak dat half in
  de hoek van een `.kaart` valt. Dan blijft er een reep over, zoals een rij
  boven een `pb-1.5` onderin de kaart.
- **focusring afgeknipt**: een ring die een knippende voorouder wegsnijdt, in
  een hoek, buiten een balk of buiten een scroller die niet meescrolt.
- **afgeronde vlakken raken elkaar**: buren in een lijst zonder 2px ertussen;
  hover naast gekozen wordt dan één klont.
- **hoekige focusring om ronde inhoud**, **dubbele focusring** en **geen
  zichtbare focusring**.

De twee vormen die het altijd goed doen in een `.kaart`: rijen van rand tot
rand (`.rij`, direct in de kaart of in een `<li>`, zonder padding eromheen), of
ingesprongen afgeronde rijen in een kaart met padding en `gap-0.5` ertussen.

Nodig: de lokale database (`npm run db:start` in `../yoim`), elke app met
`npm run dev` op zijn poort (zie `APPS` in `e2e/run.ts`), een
`.env.development.local` naar die database en `app/auth/dev/route.ts` met
`export { GET } from '@yoim/ds/auth/dev'`. Zonder dat meldt een app "niet
ingelogd".

Wat hij niet ziet: de volgorde waarin lagen getekend worden (een WebGL-canvas
tekent over een outline van zijn kaart heen, kijk zoiets met eigen ogen na),
pagina's waar geen link heen gaat, en schermen achter een klik die geen
dialoog opent.

## Tweaken en uitrollen

Wijzig hier, `npm test`, commit, tag (`git tag v0.5.6 && git push --tags`, pas als Yoran het zegt).
Per app: `npm i github:yymar/yoim-ds#v0.5.6`, build, deploy. Een app die je
niet bijwerkt blijft op zijn versie.

Ontwerpwerk gebeurt in Claude Design op de bestaande kit en landt hier als
component of token; nooit rechtstreeks in een app buiten de tokens om.
