# Kasse Song Sinh Asia Imbiss

Bestell-App fürs iPhone. Man wählt Gerichte aus oder tippt die Nummer ein und druckt Küchenzettel und Rechnung
direkt auf den **Epson TM-T88VI** im WLAN. Einen PC braucht es dafür nicht.

**App öffnen:** https://longle-cmd.github.io/songsinh-kasse/

## Einrichten auf dem iPhone
1. Die Adresse oben in **Safari** öffnen → Teilen → **„Zum Home-Bildschirm“**.
2. Die IP des Epson (**192.168.178.24**) ist schon voreingestellt.
   ⚙️ Einstellungen → **„Epson verbinden & testen“** antippen. Der Epson druckt dann einen Testzettel.
   Ändert sich die IP einmal: hinten am Drucker den Status-Knopf etwa 3 Sekunden drücken.
   Der Statusbogen zeigt die neue IP, die man dann in den Einstellungen einträgt.
3. Klappt der Test nicht: in Safari einmal **https://192.168.178.24** öffnen,
   „Details einblenden“ → „diese Website besuchen“ bestätigen, dann erneut testen.
   Hilft auch das nicht, muss das Zertifikat des Druckers auf dem iPhone installiert und als vertrauenswürdig markiert werden.
4. **Einfacher Weg ohne Zertifikat:** die kostenlose Epson-App **„TM Print Assistant“** aus dem App Store installieren.
   In der App den Drucker 192.168.178.24 hinzufügen. Dann in der Kasse unter ⚙️ → Drucker
   **„Epson über App (TM Print Assistant)“** wählen. Beim Drucken öffnet sich kurz die Epson-App, druckt und man wischt zurück.

## Am PC im Browser (mit Star TSP100III per USB)
Dieselbe Adresse funktioniert auch am PC in **Chrome oder Edge**. Dort kann die App auf **beide Drucker** drucken.
1. Den **Star-Treiber** (TSP100III futurePRNT, von star-m.jp) installieren.
   Dann unter Windows → Drucker → Star → Druckeinstellungen das Papier **„72 mm x Receipt“** wählen.
2. Die App öffnen → ⚙️ Einstellungen → **Drucker**: für Küchenzettel und Rechnung jeweils **Star** oder **Epson** wählen.
3. **Testdruck** machen. Im Chrome-Druckdialog den Star wählen, Ränder **„Keine“**, Kopf- und Fußzeilen **aus**. Chrome merkt sich das.
   **Firefox:** unter „Weitere Einstellungen“ Papierformat **72mm x Receipt**, Ränder **Keine**, Skalierung **100 %**,
   Kopf- und Fußzeilen aus. Die App gibt die Länge des Bons selbst vor, dadurch bleibt am Ende kein leeres Papier übrig.
4. Die Epson-IP 192.168.178.24 ist voreingestellt. Für den Epson fragt Chrome einmal nach **„Geräten im lokalen Netzwerk“**. Dort **Zulassen** klicken. Ein Zertifikat ist am PC nicht nötig.
5. Ohne Druckdialog drucken: den Star als Windows-Standarddrucker festlegen und Chrome über eine Verknüpfung starten:
   `"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk-printing https://longle-cmd.github.io/songsinh-kasse/`

Vom iPhone aus druckt nur der Epson, weil der Star per USB am PC hängt.

**Bonnummern:** PC und iPhone zählen getrennt. Damit sich die Nummern nicht doppeln, am PC unter Einstellungen
die **„Nächste Bestellnummer“** z. B. auf **5001** setzen. Dann bekommt das iPhone 1, 2, 3 … und der PC 5001, 5002 …

## Bedienung
- Gericht antippen oder die **Nummer** ins Suchfeld tippen und Enter drücken.
- Unten auf **„Bestellung ›“** tippen. Tisch, Abholung oder Lieferung wählen, dann **„Küche + Rechnung“**.
- Wünsche und Extras ergänzt man, indem man auf die Zeile in der Bestellung tippt.

## Tipp: feste IP für den Epson
Damit die IP 192.168.178.24 dauerhaft bleibt: in der FRITZ!Box (`fritz.box`) → Heimnetz → Netzwerk → beim Epson auf ✏️ →
„Diesem Netzwerkgerät immer die gleiche IPv4-Adresse zuweisen“ → Übernehmen.

## Speisekarte ändern
Gerichte und Preise stehen in `menu.js`. Nach einer Änderung lädt das iPhone die neue Version beim nächsten Öffnen der App.

Bestellungen und Einstellungen werden nur auf dem iPhone gespeichert. Die Rechnung ist ein einfacher Bon und nicht TSE-signiert.
