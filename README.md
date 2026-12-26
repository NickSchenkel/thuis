# Thuis

Webapp voor thuis, voor één persoon, twee of een gezin: weekmenu, boodschappen, wie haalt en wie kookt, klussen, plannen en geld.

- `proef.html` opent de app met verzonnen gegevens. `BASIS.md` legt uit hoe de app in elkaar zit.

- Alles wordt op de telefoon versleuteld (AES-GCM). De database ziet geen leesbare inhoud. De sleutel zit in de koppelcode en staat niet in deze repo.
- `database.sql` richt een Supabase-project in. De app legt uit hoe, bij Samen delen.
- De link van de gedeelde iCloud-agenda gaat bij het ophalen kort langs de database, maar wordt daar niet leesbaar bewaard.
- `ah.json` komt uit de open dataset van [Checkjebon](https://github.com/supermarkt/checkjebon) (MIT) en wordt wekelijks bijgewerkt.
- Zet nooit een koppelcode, agendalink of back-up in deze repo.

Gebruikt [ical.js](https://github.com/kewisch/ical.js) (MPL-2.0), het lettertype Inter (OFL), iconen van [Phosphor](https://phosphoricons.com) (MIT) en foto’s van Unsplash (makers in `foto/bronnen.txt`).
