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
| `iconen.js`, `foto/` | iconen en foto's van gerechten |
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
| `budget` | wat de week kost, en de verdeling | budget.js |
| `instellingen` | instellingen | instellingen.js |

## Gegevens

De opslag is dezelfde als die van de vorige versie, met drie velden erbij. Bestaande gegevens worden niet omgezet. Lees oude velden daarom altijd via de functies en schrijf altijd de nieuwe vorm.

- **Wie** (`w`): lijst van personen, leeg is nog niemand. Lees met `wie()`, `naam()`, `doet()`; wissel met `wissel()`.
- **Personen**: `mensen()`, met `doet` (0 is wel mee-eten, geen taken), `portie` (een kind bijvoorbeeld 0.5) en `niet` (wat iemand niet eet: tekst of een lijst, lees met `nietLijst()`). De namen van `a` en `b` staan in `S.names`, de rest in `S.people`.
- **Eters per dag**: `mee` (lijst van personen) en `gast` (aantal). Lees met `meeEters()`, `gasten()`, `eters()`, `porties()`. Gerechten staan genoteerd voor twee porties.
- **Rondes** (`S.rondes[datum] = {w, af}`): gelden vanaf die dag tot de volgende. `af` is gehaald. Gebruik `rondes()`, `rondeVan()`, `rondeDagen()`, `haler()`, `zetRonde()`, `schuifRonde()`.
- **Uit** (`S.uit = {huis:1, geld:1}`): onderdelen die een huishouden niet gebruikt. Lees met `aan()`.
- **Foto** (`foto` op een gerecht): naam uit `FOTO`, een eigen foto als `data:` van hooguit 32.000 tekens (past zo in één versleutelde regel) of `geen`.
- **Gerecht**: `bevat` (lijst, bijvoorbeeld `['vis']`) hoort bij `niet`. Beide gebruiken alleen de woorden uit `WENSEN`. `nietVoor(gerecht, mee)` geeft wie het niet eet.

## Vormgeving

Strak en rustig, op het niveau van bekende apps. De foto's en de inhoud geven kleur, de app zelf niet.

- **Kleuren**: wit of zwart, vier grijzen en inkt voor knoppen. `--accent` (rood) is alleen voor vandaag, te laat, nog niemand en boven budget. Geen gekleurde vlakken.
- **Maten**: letters in Inter op 28, 20, 17, 15 en 13px (34 voor één groot bedrag). Ruimte in veelvouden van 4, zijkant 20px.
- **Lijsten zijn rijen** (`.rows` met `.row`) met een dunne lijn, geen kaders of kaarten.
- **Foto's**: `foto(gerecht)` geeft de eigen foto, een foto die bij de naam past, of een grijs vlak met een icoon. Toon nooit een foto die iets anders laat zien dan het gerecht. Makers staan in `foto/bronnen.txt`.
- **Iconen**: Phosphor in `iconen.js`, gevuld voor het actieve tabblad.
- **Kop**: `top(titel, {r, plus, ik, onder})`, blijft staan bij het scrollen. `app.js` geeft de statusbalk altijd de kleur van wat eraan grenst, ook van een foto. De onderkant hoort bij de onderbalk of het paneel. Dit was een uitdrukkelijke wens.
- **Afvinken en aanpassen** zijn gescheiden: het rondje vinkt af, de tekst opent. In de boodschappenlijst vinkt de regel af en opent de prijs de details.
- **Eén hoofdknop per scherm** (`.btn`), de rest is `.btn.alt`, `.link` of een rij. Raakvlakken minstens 44px.
- Alles werkt op 360px breed, in licht en donker, en met `prefers-reduced-motion`. Geen emoji, geen hoofdletterlabels, geen tekeningen.
- Tekst is gewoon Nederlands, kort en zonder verwijt.

## Boodschappenbudget

Het weekbudget komt uit de vaste last met 'boodschap' in de naam. Een deel daarvan (`eten`, een percentage op die vaste last, standaard 60) is voor het avondeten. `begroting()` in `winkel.js` rekent alles uit in hele euro's; Week, Lijst en Geld gebruiken alleen die bedragen. Los gekochte producten blijven zeven dagen meetellen via `S.often` (`l` is de dag, `k` het aantal). Het weekvoorstel kiest eerst wat past en wisselt daarna dure gerechten tot het binnen het deel voor avondeten valt.

## Uitproberen en testen

- `proef.html` opent de app met verzonnen gegevens en eigen opslag. Start een server in de map, bijvoorbeeld `python3 -m http.server`.
- `node test/basis.cjs <map met de vorige versie>` controleert dat bestaande gegevens gelijk blijven en dat oud en nieuw samen kunnen delen. `boodschappen`, `eten`, `geld` en `huis` in `test/` testen elk hun eigen deel. Ze gebruiken Playwright.
- Zet nooit echte namen, bedragen, koppelcodes of agendalinks in deze repo. Hij is openbaar.
