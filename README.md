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

## Am PC im Browser (mit Star TSP100III per USB)
Dieselbe Adresse funktioniert auch am PC in **Chrome oder Edge**. Dort kann die App auf **beide Drucker** drucken.
1. Den **Star-Treiber** (TSP100III futurePRNT, von star-m.jp) installieren.
   Dann unter Windows → Drucker → Star → Druckeinstellungen das Papier **„72 mm x Receipt“** wählen.
2. Die App öffnen → ⚙️ Einstellungen → **Drucker**: für Küchenzettel und Rechnung jeweils **Star** oder **Epson** wählen.
3. **Testdruck** machen. Im Chrome-Druckdialog den Star wählen, Ränder **„Keine“**, Kopf- und Fußzeilen **aus**. Chrome merkt sich das.
4. Für den Epson fragt Chrome einmal nach **„Geräten im lokalen Netzwerk“**. Dort **Zulassen** klicken. Ein Zertifikat ist am PC nicht nötig.
5. Ohne Druckdialog drucken: den Star als Windows-Standarddrucker festlegen und Chrome über eine Verknüpfung starten:
   `"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk-printing https://longle-cmd.github.io/songsinh-kasse/`

Vom iPhone aus druckt nur der Epson, weil der Star per USB am PC hängt.

**Bonnummern:** PC und iPhone zählen getrennt. Damit sich die Nummern nicht doppeln, am PC unter Einstellungen
die **„Nächste Bestellnummer“** z. B. auf **5001** setzen. Dann bekommt das iPhone 1, 2, 3 … und der PC 5001, 5002 …

## Bedienung
- Gericht antippen oder die **Nummer** ins Suchfeld tippen und Enter drücken.
- Unten auf **„Bestellung ›“** tippen. Tisch, Abholung oder Lieferung wählen, dann **„Küche + Rechnung“**.
- Wünsche und Extras ergänzt man, indem man auf die Zeile in der Bestellung tippt.

## Speisekarte ändern
Gerichte und Preise stehen in `menu.js`. Nach einer Änderung lädt das iPhone die neue Version beim nächsten Öffnen der App.

Bestellungen und Einstellungen werden nur auf dem iPhone gespeichert. Die Rechnung ist ein einfacher Bon und nicht TSE-signiert.
