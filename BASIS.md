# Zo zit Thuis in elkaar

`main` is de live app: daar gaat niets heen zonder toezegging van de eigenaar.

## Waar het om draait

1. Eten is één geheel: wat eten we, wat is er nodig, wie haalt, wie kookt.
2. Vandaag beantwoordt dat en legt open vragen voor die je met één tik regelt.
3. Bij grote plannen zie je de volgende stap, wie hem doet, wat te laat is en waar nog niemand voor is.
4. Het past ook bij een gezin of iemand alleen. Vraag nooit wie iets doet als er maar één iemand is (`solo()`).

## Bestanden

| Bestand | Inhoud |
|---|---|
| `basis.css` | kleuren, letters, alle bouwstenen; onderaan een blok per scherm |
| `basis.js` | rij, vinkje, schakelaar, personen, paneel, formulier |
| `gegevens.js` | opslag, delen, agenda, personen, eten, rondes, plannen |
| `winkel.js` | producten, ingrediënten lezen, de lijst per ronde, in de kar |
| `begin.js` | gerechten, klussen en taken voor een nieuw huishouden |
| `app.js` | onderbalk, acties, schermranden, starten |
| `schermen/*.js` | één scherm of onderdeel |
| `proef.js` | verzonnen gegevens voor `proef.html` |

Verander je bestanden, verhoog dan het nummer in `sw.js` en `?v=` in `index.html` en `proef.html`. Een nieuw bestand moet ook in de lijst van `sw.js`.

## Een scherm

Een scherm levert `teken()` (geeft HTML terug) en `acties`. Een knop met `data-a="naam:waarde"` roept `acties.naam(waarde)` aan. Namen gelden voor de hele app en mogen maar één keer bestaan; de console meldt een dubbele. Alle tekst van mensen gaat door `esc()`.

Gegevens wijzig je alleen zo: `act('Melding met Herstel', () => { S.week[k].w = ['a'] })`. Dat bewaart, deelt met de andere telefoon en maakt Herstel mogelijk. Schrijf altijd op de plek zelf in `S`, niet in een kopie.

Acties die andere schermen mogen gebruiken, via `data-a` of `doe('naam', waarde)`:

| Actie | Opent | Bestand |
|---|---|---|
| `ga:scherm` | een tab | app.js |
| `wie:klus:id`, `wie:taak:id` | wie doet dit | app.js |
| `dag:datum` | een dag in het weekmenu | week.js |
| `kook:datum`, `recept:id` | kookstand | koken.js |
| `klusopen:id`, `taakopen:plan:id` | klus of taak aanpassen | huis.js, plan.js |
| `nieuweklus`, `nieuwplan` | klus of plan maken | huis.js, plan.js |
| `ronde:datum` | een boodschappenronde | boodschappen.js |
| `vanavond` | de lijst voor vandaag | boodschappen.js |
| `nieuw` | toevoegen | toevoegen.js |
| `klus:id` | klus afvinken | huis.js |
| `taak:id` | plantaak afvinken | plan.js |
| `plan:id` | één plan | plan.js |
| `spaarplan:plan-id` | sparen voor een plan, bestaand of nieuw | geld.js |
| `spaardoel:id`, `last:id` | spaardoel of vaste last, zonder id een nieuwe | geld.js |
| `instellingen` | instellingen | instellingen.js |

## Gegevens

De opslag is dezelfde als die van de vorige versie, met drie velden erbij. Bestaande gegevens worden niet omgezet. Lees oude velden daarom altijd via de functies en schrijf altijd de nieuwe vorm.

- **Wie** (`w`): lijst van personen, leeg is nog niemand. Lees met `wie()`, `naam()`, `doet()`; wissel met `wissel()`.
- **Personen**: `mensen()`, met `doet` (0 is wel mee-eten, geen taken), `portie` (een kind bijvoorbeeld 0.5) en `niet` (wat iemand niet eet: tekst of een lijst, lees met `nietLijst()`). De namen van `a` en `b` staan in `S.names`, de rest in `S.people`.
- **Eters per dag**: `mee` (lijst van personen) en `gast` (aantal). Lees met `meeEters()`, `gasten()`, `eters()`, `porties()`. Gerechten staan genoteerd voor twee porties.
- **Rondes** (`S.rondes[datum] = {w, af}`): gelden vanaf die dag tot de volgende. `af` is gehaald. Gebruik `rondes()`, `rondeVan()`, `rondeDagen()`, `haler()`, `zetRonde()`, `schuifRonde()`.
- **Uit** (`S.uit = {huis:1, geld:1}`): onderdelen die een huishouden niet gebruikt. Lees met `aan()`.
- **Gerecht**: `bevat` (lijst, bijvoorbeeld `['vis']`) hoort bij `niet`. Beide gebruiken alleen de woorden uit `WENSEN`. `nietVoor(gerecht, mee)` geeft wie het niet eet.

## Vormgeving

- **Kleur betekent iets.** Tafelkleed (`.cloth`, `.tint` met `kleur(gerecht)`) hoort bij een gerecht of plan, de rondjes horen bij personen, geel bij de lijst, blauw bij huis, roze bij geld. Knoppen zijn altijd inkt. `--late` is alleen voor te laat of nog niemand.
- **Lijsten zijn rijen**, geen kaders: `.rows` met `.row`. Kaarten alleen voor plannen en open vragen.
- **Afvinken en aanpassen** zijn gescheiden bij klussen en taken (`regel()`): het rondje vinkt af, de tekst opent. Alleen in de boodschappenlijst vinkt de hele regel af.
- **Eén hoofdknop per scherm** (`.btn`), de rest is `.btn.alt` of `.link`.
- Elk scherm begint met `<header class="top …">` met een kleurvlak tot de schermrand. `app.js` geeft de statusbalk die kleur. De onderkant hoort bij de onderbalk of het paneel. Dit was een uitdrukkelijke wens.
- Titels in Gabarito, tekst in Figtree van 17px, nooit kleiner dan 13px. Raakvlakken minstens 44px. Geen hoofdletterlabels, geen emoji.
- Alles werkt op 360px breed, in licht en donker, en met `prefers-reduced-motion`.
- Tekst is gewoon Nederlands, kort, zonder verwijt. "Had al gemoeten", niet "Je bent te laat".

## Uitproberen en testen

- `proef.html` opent de app met verzonnen gegevens en eigen opslag. Start een server in de map, bijvoorbeeld `python3 -m http.server`.
- `node test/basis.cjs <map met de vorige versie>` controleert dat bestaande gegevens gelijk blijven en dat oud en nieuw samen kunnen delen. `boodschappen`, `eten`, `geld` en `huis` in `test/` testen elk hun eigen deel. Ze gebruiken Playwright.
- Zet nooit echte namen, bedragen, koppelcodes of agendalinks in deze repo. Hij is openbaar.
