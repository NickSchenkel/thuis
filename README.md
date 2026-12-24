# Thuis

Webapp voor twee: weekmenu, boodschappen, huishouden, plannen en de gezamenlijke rekening.

- Alles wordt op de telefoon versleuteld (AES-GCM). De database ziet geen leesbare inhoud. De sleutel zit in de koppelcode en staat niet in deze repo.
- `database.sql` richt een Supabase-project in. De app legt uit hoe, bij Samen delen.
- De link van de gedeelde iCloud-agenda gaat bij het ophalen kort langs de database, maar wordt daar niet leesbaar bewaard.
- `ah.json` komt uit de open dataset van [Checkjebon](https://github.com/supermarkt/checkjebon) (MIT) en wordt wekelijks bijgewerkt.
- Zet nooit een koppelcode, agendalink of back-up in deze repo.

Gebruikt [ical.js](https://github.com/kewisch/ical.js) (MPL-2.0) en de lettertypen Figtree en Gabarito (OFL).
