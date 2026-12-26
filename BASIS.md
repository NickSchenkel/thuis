# De basis van het nieuwe Thuis

Branch `nieuw-ontwerp`. `main` is de live app: daar gaat niets heen zonder dat Nick dat zegt.
`ontwerp/` is het klikbare voorbeeld waar elk scherm op moet lijken. De vorige app (`app.js` op `main`) is het voorbeeld voor wat er allemaal moet blijven werken. Voor de pull request gaat `ontwerp/` weg.

## Waar het om draait

1. Eten is één geheel: wat eten we, wat is er nodig, wie haalt, wie kookt.
2. Vandaag beantwoordt dat en legt open vragen voor die je met één tik regelt.
3. Bij grote plannen zie je de volgende stap, wie hem doet, wat te laat is en waar nog niemand voor is.
4. Het past ook bij een gezin of iemand alleen. Vraag nooit wie iets doet als er maar één iemand is (`solo()`).

## Bestanden

| Bestand | Inhoud | Wie past het aan |
|---|---|---|
| `basis.css` | kleuren, letters, alle bouwstenen; onderaan een blok per scherm | alleen je eigen blok |
| `basis.js` | rij, vinkje, schakelaar, personen, paneel, formulier | niemand zonder overleg |
| `gegevens.js` | opslag, delen, agenda, personen, eten, rondes, plannen | niemand zonder overleg |
| `winkel.js` | producten, ingrediënten lezen, de lijst | niemand zonder overleg |
| `app.js` | onderbalk, acties, schermranden, starten | niemand zonder overleg |
| `schermen/*.js` | één scherm of onderdeel | het onderdeel dat het bouwt |

Mis je iets in een gedeeld bestand, voeg het dan toe als losse nieuwe functie, verander niets bestaands, en noem het in je pull request. Zo blijven de onderdelen samen te voegen.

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
| `spaarplan:plan` | sparen voor een plan | geld.js |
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
- `node test/basis.cjs <map met main>` controleert dat gegevens van de vorige versie gelijk blijven en dat oud en nieuw samen kunnen delen. Moet groen zijn voor elke pull request.
- Zet nooit echte namen, bedragen, koppelcodes of agendalinks in deze repo. Hij is openbaar.

## Onderdelen

Elk onderdeel vertrekt van `nieuw-ontwerp` en maakt een pull request naar `nieuw-ontwerp`.

**1. Vandaag** (`onderdeel/vandaag`): `schermen/vandaag.js`.
Gerecht met nodig, haalt en kookt. Nog te regelen, hooguit drie vragen: wie kookt, wie haalt, een lege dag, een plantaak zonder iemand. Is er voor vandaag eten zonder ronde, vraag dan wie haalt en maak de ronde. Agenda, jouw klussen en taken, morgen. Verandert met `moment()`: na het eten Gegeten of Toch niet gekookt.

**2. Eten** (`onderdeel/eten`): `schermen/week.js`, `schermen/koken.js`.
Weekstroken, dagpaneel (gerecht, thuis of niet, kookt, haalt, wie eet mee, gasten, ruilen, volg weer de agenda), weekvoorstel, kookstand met wekker. Uit de vorige versie: gerechten maken en aanpassen met geplakte ingrediënten, stappen, link, bord en nieuw `bevat`, restjes en afhalen, minder snel herhalen, snelle gerechten op drukke dagen, wie avonddienst heeft kookt niet.

**3. Boodschappen** (`onderdeel/boodschappen`): `schermen/boodschappen.js`, `schermen/toevoegen.js`.
Lijst per pad, rondes (wie, wanneer, extra ronde, klaar zet `af`), toevoegen met raden wat het is. Uit de vorige versie: ander product kiezen uit Albert Heijn, aantal, altijd in huis en is op, vaak gekocht, plantaken met spullen, klaar met boodschappen (zie `bought` in de oude `app.js`), Zet op Mijn lijst, prijsdatum, terugkomen waar je was in de winkel.

**4. Huis en plannen** (`onderdeel/huis`): `schermen/huis.js`, `schermen/plan.js`.
Huis met verlichte ramen, overzicht over alle plannen, klussen. Uit de vorige versie: klus maken en aanpassen met ritme, om en om (`alt`), een dag uitstellen, losse klusjes, plan maken (verhuizing of leeg), fases, datum verschuiven, taken met kosten en spullen, maandkalender met afspraken en taken.

**5. Geld en huishouden** (`onderdeel/geld`): `schermen/geld.js`, `schermen/instellingen.js`.
Inleg, vaste lasten, speling, boodschappen naast weekbudget, sparen met rekentool twee kanten op, sparen voor een plan, gestort en bijgeschreven. Instellingen: personen met portie en eetwens, onderdelen uit, van wie is deze telefoon, samen delen, koppelcode, agendalink, back-up, loskoppelen, eerste start. De bedragen per persoon blijven in `joint.a` en `joint.b`; voor meer personen komt er een sleutel per persoon bij.
