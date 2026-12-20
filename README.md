# Kasse Song Sinh Asia Imbiss

Bestell-App fürs iPhone. Man wählt Gerichte aus oder tippt die Nummer ein und druckt Küchenzettel und Rechnung
direkt auf den **Epson TM-T88VI** im WLAN. Einen PC braucht es dafür nicht.

**App öffnen:** https://longle-cmd.github.io/songsinh-kasse/

## Einrichten auf dem iPhone
1. Die Adresse oben in **Safari** öffnen → Teilen → **„Zum Home-Bildschirm“**.
2. Die Einstellungen öffnen sich beim ersten Start. Dort die **IP-Adresse des Epson** eintragen.
   Die IP findet man so: hinten am Drucker den Status-Knopf etwa 3 Sekunden drücken, dann druckt er einen Statusbogen.
   Danach **„Epson verbinden & testen“**.
3. Klappt der Test nicht: in Safari einmal `https://<IP-des-Epson>` öffnen,
   „Details einblenden“ → „diese Website besuchen“ bestätigen, dann erneut testen.
   Hilft auch das nicht, muss das Zertifikat des Druckers auf dem iPhone installiert und als vertrauenswürdig markiert werden.

## Bedienung
- Gericht antippen oder die **Nummer** ins Suchfeld tippen und Enter drücken.
- Unten auf **„Bestellung ›“** tippen. Tisch, Abholung oder Lieferung wählen, dann **„Küche + Rechnung“**.
- Wünsche und Extras ergänzt man, indem man auf die Zeile in der Bestellung tippt.

## Speisekarte ändern
Gerichte und Preise stehen in `menu.js`. Nach einer Änderung lädt das iPhone die neue Version beim nächsten Öffnen der App.

Bestellungen und Einstellungen werden nur auf dem iPhone gespeichert. Die Rechnung ist ein einfacher Bon und nicht TSE-signiert.
