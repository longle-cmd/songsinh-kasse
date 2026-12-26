/* Speisekarte Song Sinh Asia Imbiss – Stand: Website, Dezember 2026.
   Preise, Gerichte und Optionen hier anpassen. tax = MwSt-Satz in %, kitchen:false = nicht auf den Küchenzettel. */
window.MENU = {
 "restaurant": {
  "name": "Song Sinh Asia Imbiss",
  "addr1": "Friedrich-Huth-Straße 2A",
  "addr2": "21698 Harsefeld",
  "phone": "04164 897725"
 },
 "groups": {
  "beilage": {
   "name": "Beilage",
   "preselect": true,
   "choices": [
    {
     "name": "Reis",
     "price": 0,
     "hideKitchen": true
    },
    {
     "name": "Gebratene Nudeln",
     "short": "statt Reis: GEBR. NUDELN",
     "price": 3
    },
    {
     "name": "Gebratener Reis",
     "short": "statt Reis: GEBR. REIS",
     "price": 3
    }
   ]
  },
  "mittag": {
   "name": "Dazu (Mittagsmenü)",
   "choices": [
    {
     "name": "Pekingsuppe",
     "price": 0
    },
    {
     "name": "4 Mini-Frühlingsrollen",
     "price": 0
    }
   ]
  },
  "wuensche": {
   "name": "Wünsche",
   "type": "multi",
   "choices": [
    {
     "name": "ohne Geschmacksverstärker",
     "short": "OHNE GESCHMACKSVERSTÄRKER"
    },
    {
     "name": "nicht scharf",
     "short": "NICHT SCHARF"
    },
    {
     "name": "extra scharf",
     "short": "EXTRA SCHARF"
    }
   ]
  },
  "extras": {
   "name": "Extras",
   "type": "multi",
   "choices": [
    {
     "name": "Süß-Sauer-Dip",
     "price": 1
    },
    {
     "name": "Sojasauce",
     "price": 1
    },
    {
     "name": "Sambal Oelek",
     "price": 1
    },
    {
     "name": "Portion Reis",
     "price": 3
    }
   ]
  }
 },
 "categories": [
  {
   "id": "suppen-vorspeisen",
   "name": "Suppen / Vorspeisen",
   "tax": 7,
   "items": [
    {
     "nr": "1",
     "name": "Pikante, sauer-scharfe Suppe",
     "price": 3.5,
     "codes": "8",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "2",
     "name": "Wan Tan Suppe mit Gemüse",
     "price": 4.5,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "3",
     "name": "Eiersuppe mit Hühnerfleisch und Gemüse",
     "price": 4.5,
     "codes": "7,C",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "4",
     "name": "Nudelsuppe mit Hühnerfleisch und Gemüse",
     "price": 4.5,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "10",
     "name": "Frühlingsrollen, hausgemacht (2 große)",
     "price": 5.0,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "11",
     "name": "Krupuk (Krabbenchips)",
     "price": 3.0,
     "codes": "B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "12",
     "name": "Gebackene Wan Tan (8 Stück)",
     "price": 5.0,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "13",
     "name": "Mini-Frühlingsrollen, vegetarisch (10 Stück)",
     "price": 5.0,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "14",
     "name": "Curry-Trigon-Samosa, vegetarisch (10 Stück)",
     "price": 5.0,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "15",
     "name": "Tüten-Mix (Nr. 12, 13, 14 – 12 Stück)",
     "price": 6.5,
     "codes": "7",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "16",
     "name": "Gebackene Garnelen (5 Stück)",
     "price": 7.0,
     "codes": "7,B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "17",
     "name": "Hühnerspieße mit Erdnusssauce (4 Stück)",
     "price": 7.0,
     "codes": "6,E",
     "groups": [
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "mittagsmenue",
   "name": "Mittagsmenü",
   "tax": 7,
   "info": "mit Reis (außer Nudel-/Reisgerichte) · Nudeln oder gebr. Reis +3 € · mit Pekingsuppe oder 4 Mini-Frühlingsrollen · Di–Fr 11:00–15:00, Sa 12:00–15:00 Uhr, außer an Feiertagen · (1,3,5)",
   "items": [
    {
     "nr": "M1",
     "name": "Curry-Huhn mit verschiedenem Gemüse",
     "price": 11.0,
     "codes": "6,K",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M2",
     "name": "Hühnerfleisch mit verschiedenem Gemüse",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M3",
     "name": "Hühnerfleisch mit Gemüse und Knoblauch",
     "price": 11.0,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M4",
     "name": "Gebackene Hühnerbrust süß-sauer",
     "price": 11.0,
     "codes": "2,7",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M5",
     "name": "Gebratener Reis mit Hühnerfleisch",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M6",
     "name": "Gebratener Reis mit knusprigem Hähnchen",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M7",
     "name": "Gebratene Nudeln mit Hühnerfleisch",
     "price": 11.0,
     "codes": "7,8",
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M8",
     "name": "Gebratene Nudeln mit knusprigem Hähnchen",
     "price": 11.0,
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M9",
     "name": "Gebackenes Schweinefleisch süß-sauer",
     "price": 11.0,
     "codes": "2,7",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M10",
     "name": "Schweinefleisch „Chop Suey“ mit Gemüse",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M11",
     "name": "Schweinefleisch mit Gemüse & Knoblauch",
     "price": 11.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M12",
     "name": "Rindfleisch mit Gemüse und Knoblauch",
     "price": 12.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M13",
     "name": "Rindfleisch mit Zwiebeln und Porree",
     "price": 12.0,
     "codes": "8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M14",
     "name": "Gebratene Nudeln mit knuspriger Ente",
     "price": 13.0,
     "codes": "7,8",
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M15",
     "name": "Gebratener Reis mit knuspriger Ente",
     "price": 13.0,
     "codes": "8",
     "groups": [
      "mittag",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M16",
     "name": "Knusprige Ente süß-sauer",
     "price": 13.0,
     "codes": "2,7",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M17",
     "name": "Knusprige Ente mit Gemüse",
     "price": 13.0,
     "codes": "7,8",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "M18",
     "name": "Knuspriger Fisch süß-sauer",
     "price": 12.0,
     "codes": "2,7,D",
     "groups": [
      "mittag",
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "spezialitaeten-des-hauses",
   "name": "Spezialitäten des Hauses",
   "tax": 7,
   "info": "mit Reis (außer Nudel-/Reisgerichte) · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "S.1",
     "name": "Geschmorte Garnelen mit süß-saurer Sauce",
     "price": 13.0,
     "codes": "2,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.1a",
     "name": "Geschmorte Garnelen mit pikanter Sauce",
     "price": 13.0,
     "spicy": "leicht scharf",
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.2",
     "name": "Gebratenes Hühnerfleisch und Garnelen in pikanter Sauce",
     "price": 13.0,
     "spicy": "leicht scharf",
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.3",
     "name": "Gebratenes Schweinefleisch, Hühnerfleisch und Garnelen",
     "price": 13.0,
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.4",
     "name": "Drei Fleischarten mit Cashewnüssen",
     "price": 13.0,
     "spicy": "scharf",
     "codes": "8,H",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.5",
     "name": "Knusprige Ente mit gebackenem Hähnchen, Knoblauch und Pakchoy* in pikanter Sauce",
     "price": 16.0,
     "spicy": "scharf",
     "codes": "7,8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.6",
     "name": "Gebratene Nudeln mit verschiedenem Fleisch und Garnelen",
     "price": 13.0,
     "codes": "8,B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.7",
     "name": "Knusprige Ente mit Thai-Curry",
     "price": 16.0,
     "spicy": "sehr scharf",
     "codes": "3,6,7,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.8",
     "name": "Knusprige Ente mit drei Fleischarten",
     "price": 17.0,
     "codes": "7,8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.9",
     "name": "Gebratene Garnelen und asiatisches Gemüse",
     "price": 16.0,
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.10",
     "name": "Gebratene Garnelen mit Thai-Curry",
     "price": 17.0,
     "spicy": "sehr scharf",
     "codes": "3,6,7,K,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.12",
     "name": "Mix-Teller: gebackenes Hähnchen, Schweinefleisch und Garnelen süß-sauer",
     "price": 14.0,
     "codes": "2,7,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.13",
     "name": "Mix-Teller: gebackenes Hähnchen, Schweinefleisch und Garnelen in pikanter Sauce",
     "price": 14.0,
     "spicy": "leicht scharf",
     "codes": "7,8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "S.14",
     "name": "Drei Fleischarten mit Garnelen, Pakchoy*, Knoblauch und Sojasprossen",
     "price": 16.0,
     "spicy": "scharf",
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "thaisuppen",
   "name": "Thaisuppen",
   "tax": 7,
   "info": "mit Kokosmilch und Kuhmilch · (1,3,5,6,K)",
   "items": [
    {
     "nr": "90",
     "name": "Tom Ka Gai – Suppe mit Hühnerfleisch",
     "price": 5.0,
     "spicy": "leicht scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "91",
     "name": "Tom Yam Kung – Suppe mit Garnelen",
     "price": 5.5,
     "spicy": "leicht scharf",
     "codes": "B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "92",
     "name": "Tofu-Suppe mit Gemüse",
     "price": 5.0,
     "spicy": "leicht scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "thaigerichte",
   "name": "Thaigerichte",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 € · mit roter Currysauce, Kokosmilch, Kuhmilch und verschiedenem Gemüse · (1,3,5,6,K)",
   "items": [
    {
     "nr": "93",
     "name": "Thai-Curry mit Entenfleischstreifen",
     "price": 15.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "94",
     "name": "Thai-Curry mit knusprigem Hühnerfleisch",
     "price": 12.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "94a",
     "name": "Thai-Curry mit gebackener Hühnerbrust",
     "price": 12.0,
     "spicy": "sehr scharf",
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "95",
     "name": "Thai-Curry mit gebackenen Garnelen",
     "price": 17.0,
     "spicy": "sehr scharf",
     "codes": "7,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "96",
     "name": "Thai-Curry mit gebratenem Rindfleisch",
     "price": 13.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "97",
     "name": "Thai-Curry mit drei Fleischsorten",
     "price": 13.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "98",
     "name": "Thai-Curry mit gebratenem Hühnerfleisch",
     "price": 12.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "99",
     "name": "Thai-Curry mit Tofu",
     "price": 12.0,
     "spicy": "sehr scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "rahmgerichte",
   "name": "Rahmgerichte",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 € · mit Kokosmilch, Kuhmilch und frischem Gemüse · (1,3,5,6,8,K)",
   "items": [
    {
     "nr": "110",
     "name": "Rahmsauce mit gebackener Hühnerbrust",
     "price": 12.0,
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "111",
     "name": "Rahmsauce mit gebratenem Hühnerfleisch",
     "price": 12.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "112",
     "name": "Rahmsauce mit knusprigem Hühnerfleisch",
     "price": 12.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "113",
     "name": "Rahmsauce mit gebackenen Schweinebällchen",
     "price": 12.0,
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "114",
     "name": "Rahmsauce mit knusprigem Fisch",
     "price": 13.0,
     "codes": "7,D",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "115",
     "name": "Rahmsauce mit gebratenem Rindfleisch",
     "price": 14.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "116",
     "name": "Rahmsauce mit 2× gebratenem Rindfleisch",
     "price": 14.5,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "117",
     "name": "Rahmsauce mit Entenfleischstreifen (nicht knusprig)",
     "price": 15.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "118",
     "name": "Rahmsauce mit knuspriger Ente",
     "price": 16.0,
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "119",
     "name": "Rahmsauce mit gebackenen Garnelen",
     "price": 17.0,
     "codes": "7,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "szechuangerichte",
   "name": "Szechuangerichte",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 € · pikant, süß-sauer mit Gemüse und Knoblauch · (1,3,5,8)",
   "items": [
    {
     "nr": "120",
     "name": "Szechuan mit gebackener Hühnerbrust",
     "price": 12.0,
     "spicy": "scharf",
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "121",
     "name": "Szechuan mit gebratenem Hühnerfleisch",
     "price": 12.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "122",
     "name": "Szechuan mit knusprigem Hühnerfleisch",
     "price": 12.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "123",
     "name": "Szechuan mit gebackenen Schweinebällchen",
     "price": 12.0,
     "spicy": "scharf",
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "124",
     "name": "Szechuan mit knusprigem Fisch",
     "price": 13.0,
     "spicy": "scharf",
     "codes": "7,D",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "125",
     "name": "Szechuan mit gebratenem Rindfleisch",
     "price": 14.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "126",
     "name": "Szechuan mit 2× gebratenem Rindfleisch",
     "price": 14.5,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "127",
     "name": "Szechuan mit Entenfleischstreifen (nicht knusprig)",
     "price": 15.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "128",
     "name": "Szechuan mit knuspriger Ente",
     "price": 16.0,
     "spicy": "scharf",
     "codes": "7",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "129",
     "name": "Szechuan mit gebackenen Garnelen",
     "price": 17.0,
     "spicy": "scharf",
     "codes": "7,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebackene-huehnerbrust",
   "name": "Gebackene Hühnerbrust",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "20",
     "name": "Gebackene Hühnerbrust mit süß-saurer Sauce",
     "price": 11.0,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "20a",
     "name": "Gebackene Hühnerbrust mit pikanter Sauce und Gemüse",
     "price": 11.0,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "21",
     "name": "Gebackene Hühnerbrust mit verschiedenem Gemüse",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "21a",
     "name": "Gebackene Hühnerbrust mit Erdnuss-Currysauce und Gemüse",
     "price": 12.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "21b",
     "name": "Gebackene Hühnerbrust mit Erdnusssauce",
     "price": 12.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "22",
     "name": "Gebackene Hühnerbrust mit Sojasprossen",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "knuspriges-huehnerfleisch",
   "name": "Knuspriges Hühnerfleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "23",
     "name": "Knuspriges Hühnerfleisch mit Currysauce und Gemüse",
     "price": 12.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "23a",
     "name": "Knuspriges Hühnerfleisch mit süß-saurer Sauce",
     "price": 11.0,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "24",
     "name": "Knuspriges Hühnerfleisch mit Pakchoy*, Bambus und Knoblauch",
     "price": 11.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratenes-huehnerfleisch",
   "name": "Gebratenes Hühnerfleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "25",
     "name": "Gebratenes Hühnerfleisch mit Bambus, Paprika, Pilzen und Zwiebeln",
     "price": 11.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "25a",
     "name": "Curry-Huhn mit verschiedenem Gemüse",
     "price": 12.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "25b",
     "name": "Hühnerspieße mit Erdnuss-Currysauce",
     "price": 12.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "26",
     "name": "Gebratenes Hühnerfleisch mit Gemüse und süß-saurer Sauce",
     "price": 11.0,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "27",
     "name": "Gebratenes Hühnerfleisch mit Erdnusssauce und Gemüse",
     "price": 12.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "28",
     "name": "Gebratenes Hühnerfleisch „Chop Suey“",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "29",
     "name": "Gebratenes Hühnerfleisch mit Gemüse und Knoblauch",
     "price": 11.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "29a",
     "name": "Gebratenes Hühnerfleisch mit Cashewnüssen und Gemüse",
     "price": 12.0,
     "codes": "8,H",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebackenes-schweinefleisch",
   "name": "Gebackenes Schweinefleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "30",
     "name": "Gebackenes Schweinefleisch mit süß-saurer Sauce",
     "price": 11.0,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "31",
     "name": "Gebackenes Schweinefleisch mit verschiedenem Gemüse",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "32",
     "name": "Gebackenes Schweinefleisch mit Sojasprossen",
     "price": 11.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "33",
     "name": "Gebackenes Schweinefleisch mit Currysauce und Gemüse",
     "price": 12.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratenes-schweinefleisch",
   "name": "Gebratenes Schweinefleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "34",
     "name": "Gebratenes Schweinefleisch mit Pakchoy*, Bambus und Knoblauch",
     "price": 11.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "35",
     "name": "Gebratenes Schweinefleisch mit Bambus, Paprika, Pilzen und Zwiebeln",
     "price": 11.0,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "36",
     "name": "2× gebratenes Schweinefleisch mit Gemüse",
     "price": 11.5,
     "spicy": "scharf",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "38",
     "name": "Gebratenes Schweinefleisch „Chop Suey“",
     "price": 11.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "39",
     "name": "Gebratenes Schweinefleisch mit Champignons, Zwiebeln und Brokkoli",
     "price": 11.0,
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "39a",
     "name": "Gebratenes Schweinefleisch mit Cashewnüssen und Gemüse",
     "price": 12.0,
     "codes": "H",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratenes-rindfleisch",
   "name": "Gebratenes Rindfleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "40",
     "name": "Gebratenes Rindfleisch mit Zwiebeln und Porree",
     "price": 12.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "42",
     "name": "Gebratenes Rindfleisch mit Sojasprossen",
     "price": 12.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "43",
     "name": "Gebratenes Rindfleisch mit Currysauce und Gemüse",
     "price": 13.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "43a",
     "name": "Gebratenes Rindfleisch mit Erdnuss-Currysauce und Gemüse",
     "price": 13.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "43b",
     "name": "Gebratenes Rindfleisch mit Erdnusssauce und Gemüse",
     "price": 13.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "44",
     "name": "Gebratenes Rindfleisch mit Pakchoy*, Bambus und Knoblauch",
     "price": 12.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "45",
     "name": "Gebratenes Rindfleisch mit Bambus, Paprika, Zwiebeln und Pilzen",
     "price": 12.0,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "46",
     "name": "2× gebratenes Rindfleisch mit Gemüse",
     "price": 12.5,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "48",
     "name": "Gebratenes Rindfleisch „Chop Suey“",
     "price": 12.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "48a",
     "name": "Gebratenes Rindfleisch mit Cashewnüssen und Gemüse",
     "price": 13.0,
     "codes": "8,H",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "knusprige-ente",
   "name": "Knusprige Ente",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "50",
     "name": "Knusprige Ente mit süß-saurer Sauce",
     "price": 15.0,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "50a",
     "name": "Knusprige Ente mit pikanter Sauce und Gemüse",
     "price": 15.0,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "51",
     "name": "Knusprige Ente mit verschiedenem Gemüse",
     "price": 15.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "52",
     "name": "Knusprige Ente mit Sojasprossen",
     "price": 15.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "53",
     "name": "Knusprige Ente mit Currysauce und Gemüse",
     "price": 16.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "54",
     "name": "Knusprige Ente mit Pakchoy*, Bambus und Knoblauch",
     "price": 15.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "55",
     "name": "Knusprige Ente mit Bambus, Paprika, Pilzen und Zwiebeln",
     "price": 15.0,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "56",
     "name": "Knusprige Ente „Chop Suey“",
     "price": 15.0,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "57",
     "name": "Knusprige Ente mit Erdnusssauce",
     "price": 16.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "57a",
     "name": "Knusprige Ente mit Erdnuss-Currysauce und Gemüse",
     "price": 16.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "59a",
     "name": "Knusprige Ente mit Cashewnüssen und Gemüse",
     "price": 16.0,
     "codes": "8,H",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratenes-entenfleisch",
   "name": "Gebratenes Entenfleisch",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "58",
     "name": "Gebratenes Entenfleisch „Chop Suey“",
     "price": 14.5,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "58a",
     "name": "Gebratenes Entenfleisch mit Currysauce und Gemüse",
     "price": 15.0,
     "codes": "6,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "58b",
     "name": "Gebratenes Entenfleisch mit Erdnusssauce und Gemüse",
     "price": 15.0,
     "codes": "2,6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "58c",
     "name": "Gebratenes Entenfleisch mit Bambus, Paprika, Pilzen und Zwiebeln",
     "price": 14.5,
     "spicy": "scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "meeresgerichte",
   "name": "Meeresgerichte",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "60",
     "name": "Knuspriger Fisch mit süß-saurer Sauce",
     "price": 12.0,
     "codes": "2,D",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "60a",
     "name": "Knuspriger Fisch mit pikanter Sauce",
     "price": 12.0,
     "spicy": "leicht scharf",
     "codes": "8,D",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "60b",
     "name": "Knuspriger Fisch mit Currysauce",
     "price": 13.0,
     "codes": "6,D",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "62",
     "name": "Knuspriger Fisch mit Erdnusssauce",
     "price": 13.0,
     "codes": "2,6,K,D,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "64",
     "name": "Gebackene Garnelen mit süß-saurer Sauce",
     "price": 16.0,
     "codes": "2,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "64a",
     "name": "Gebackene Garnelen mit pikanter Sauce",
     "price": 16.0,
     "spicy": "leicht scharf",
     "codes": "8,B",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratene-nudeln",
   "name": "Gebratene Nudeln",
   "tax": 7,
   "info": "mit Gemüse · (1,3,5,7,8)",
   "items": [
    {
     "nr": "70",
     "name": "Bami Goreng Spezial (verschiedene Fleischarten mit 2 Hühnerspießen)",
     "price": 13.0,
     "spicy": "scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "71",
     "name": "Bami Goreng (verschiedene Fleischarten)",
     "price": 12.0,
     "spicy": "scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "72",
     "name": "Gebratene Nudeln mit knuspriger Ente",
     "price": 13.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "72a",
     "name": "Gebratene Nudeln mit gebratenen Entenfleischstreifen",
     "price": 12.5,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "73",
     "name": "Gebratene Nudeln mit knusprigem Hühnerfleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "73a",
     "name": "Gebratene Nudeln mit gebackener Hühnerbrust",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "74",
     "name": "Gebratene Nudeln mit gebratenem Hühnerfleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "75",
     "name": "Gebratene Nudeln mit verschiedenem Fleisch",
     "price": 12.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "76",
     "name": "Gebratene Nudeln mit gebratenen Garnelen",
     "price": 12.0,
     "codes": "B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "77",
     "name": "Gebratene Nudeln nur mit Gemüse",
     "price": 8.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "78",
     "name": "Gebratene Nudeln mit gebratenem Schweinefleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "79",
     "name": "Gebratene Nudeln mit gebratenem Rindfleisch",
     "price": 12.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "gebratener-reis",
   "name": "Gebratener Reis",
   "tax": 7,
   "info": "mit Gemüse · (1,3,5,7,8)",
   "items": [
    {
     "nr": "80",
     "name": "Nasi Goreng Spezial (verschiedene Fleischarten mit 2 Hühnerspießen)",
     "price": 13.0,
     "spicy": "scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "81",
     "name": "Nasi Goreng (verschiedene Fleischarten)",
     "price": 12.0,
     "spicy": "scharf",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "82",
     "name": "Gebratener Reis mit knuspriger Ente",
     "price": 13.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "82a",
     "name": "Gebratener Reis mit gebratenen Entenfleischstreifen",
     "price": 12.5,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "83",
     "name": "Gebratener Reis mit knusprigem Hühnerfleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "83a",
     "name": "Gebratener Reis mit gebackener Hühnerbrust",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "84",
     "name": "Gebratener Reis mit gebratenem Hühnerfleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "85",
     "name": "Gebratener Reis mit verschiedenem Fleisch",
     "price": 12.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "86",
     "name": "Gebratener Reis mit gebratenen Garnelen",
     "price": 12.0,
     "codes": "B",
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "87",
     "name": "Gebratener Reis nur mit Gemüse",
     "price": 8.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "88",
     "name": "Gebratener Reis mit gebratenem Schweinefleisch",
     "price": 11.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "89",
     "name": "Gebratener Reis mit gebratenem Rindfleisch",
     "price": 12.0,
     "groups": [
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "vegetarische-gerichte",
   "name": "Vegetarische Gerichte",
   "tax": 7,
   "info": "mit Reis · Nudeln oder gebr. Reis +3 €",
   "items": [
    {
     "nr": "V.1",
     "name": "Buddhistische Fastenspeise (verschiedenes Gemüse)",
     "price": 10.5,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.2",
     "name": "Tofu „Chop Suey“",
     "price": 10.5,
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.3",
     "name": "Tofu mit Gemüse und Erdnusssauce",
     "price": 11.5,
     "codes": "8,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.4",
     "name": "Tofu mit Pakchoy* und Sojasprossen",
     "price": 10.5,
     "spicy": "leicht scharf",
     "codes": "8",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.6",
     "name": "Gemüse mit Erdnusssauce",
     "price": 11.0,
     "codes": "6,K,E",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.7",
     "name": "Gemüse mit Thai-Currysauce",
     "price": 11.0,
     "spicy": "sehr scharf",
     "codes": "K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.8",
     "name": "Gemüse mit Rahmsauce",
     "price": 11.0,
     "codes": "6,8,K",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    },
    {
     "nr": "V.9",
     "name": "Gemüse süß-sauer",
     "price": 10.5,
     "codes": "2",
     "groups": [
      "beilage",
      "wuensche",
      "extras"
     ]
    }
   ]
  },
  {
   "id": "dessert",
   "name": "Dessert",
   "tax": 7,
   "items": [
    {
     "nr": "D.2",
     "name": "Gebackene Bananen mit Honig",
     "price": 5.0,
     "codes": "7"
    }
   ]
  },
  {
   "id": "getraenke",
   "name": "Getränke",
   "tax": 19,
   "kitchen": false,
   "items": [
    {
     "nr": "100",
     "name": "0,33 l Getränk",
     "price": 3.0,
     "codes": "3,4",
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Cola"
        },
        {
         "name": "Pepsi"
        },
        {
         "name": "Schwipp Schwapp"
        },
        {
         "name": "Sprite"
        },
        {
         "name": "Fanta"
        }
       ]
      }
     ]
    },
    {
     "nr": "101",
     "name": "Mineralwasser, Apfelschorle 0,5 l",
     "price": 3.0,
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Mineralwasser"
        },
        {
         "name": "Apfelschorle"
        }
       ]
      }
     ]
    },
    {
     "nr": "102",
     "name": "Vietnam-, Chinabier 0,33 l",
     "price": 4.0,
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Vietnambier"
        },
        {
         "name": "Chinabier"
        }
       ]
      }
     ]
    },
    {
     "nr": "103",
     "name": "Mangosaft, Lycheesaft 0,2 l",
     "price": 3.5,
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Mangosaft"
        },
        {
         "name": "Lycheesaft"
        }
       ]
      }
     ]
    },
    {
     "nr": "104",
     "name": "Warsteiner, Astra 0,33 l",
     "price": 3.5,
     "codes": "3,4",
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Warsteiner"
        },
        {
         "name": "Astra"
        }
       ]
      }
     ]
    },
    {
     "nr": "105",
     "name": "Coca-Cola, Cola Zero, Fanta, Sprite 1 l",
     "price": 4.5,
     "codes": "3,4",
     "groups": [
      {
       "name": "Sorte",
       "choices": [
        {
         "name": "Coca-Cola"
        },
        {
         "name": "Cola Zero"
        },
        {
         "name": "Fanta"
        },
        {
         "name": "Sprite"
        }
       ]
      }
     ]
    },
    {
     "nr": "106",
     "name": "Capri-Sonne 0,2 l",
     "price": 1.5
    }
   ]
  },
  {
   "id": "extras",
   "name": "Extras",
   "tax": 7,
   "items": [
    {
     "nr": "200",
     "name": "Extra Reis",
     "price": 3.0,
     "short": "EXTRA REIS"
    },
    {
     "nr": "201",
     "name": "Gebratene Nudeln statt Reis",
     "short": "STATT REIS: GEBR. NUDELN",
     "price": 3.0,
     "attach": "Gebratene Nudeln"
    },
    {
     "nr": "202",
     "name": "Gebratener Reis statt Reis",
     "short": "STATT REIS: GEBR. REIS",
     "price": 3.0,
     "attach": "Gebratener Reis"
    },
    {
     "nr": "300",
     "name": "Sauce extra",
     "price": 3.5,
     "groups": [
      {
       "name": "Sauce",
       "choices": [
        {
         "name": "süß-sauer"
        },
        {
         "name": "pikant"
        },
        {
         "name": "Erdnuss",
         "price": 0.5
        },
        {
         "name": "Thai Curry",
         "price": 0.5
        },
        {
         "name": "Erdnuss Curry",
         "price": 0.5
        },
        {
         "name": "Chop Suey",
         "price": 0.5
        },
        {
         "name": "Rahm",
         "price": 0.5
        },
        {
         "name": "Szechuan",
         "price": 0.5
        },
        {
         "name": "Nummer",
         "short": "SAUCE NACH NUMMER",
         "price": -0.5
        }
       ]
      }
     ]
    },
    {
     "nr": "400",
     "name": "Ente extra",
     "price": 10.0,
     "groups": [
      {
       "name": "Größe",
       "choices": [
        {
         "name": "klein",
         "price": 0
        },
        {
         "name": "mittel",
         "price": 2,
         "nr": "401"
        },
        {
         "name": "groß",
         "price": 4,
         "nr": "402"
        }
       ]
      }
     ],
     "short": "ENTE EXTRA"
    },
    {
     "nr": "403",
     "name": "Huhn extra",
     "price": 7.0,
     "short": "HUHN EXTRA"
    },
    {
     "nr": "500",
     "name": "Dip extra",
     "price": 1.0,
     "groups": [
      {
       "name": "Dip",
       "choices": [
        {
         "name": "Süß-Sauer-Dip"
        },
        {
         "name": "Sojasauce"
        },
        {
         "name": "Sambal Oelek"
        }
       ]
      }
     ]
    }
   ],
   "info": "200 Extra Reis · 201 Nudeln statt Reis · 202 gebr. Reis statt Reis · 300 Sauce · 400 Ente · 403 Huhn · 500 Dip"
  },
  {
   "id": "kuerzel",
   "name": "Wünsche (Kürzel)",
   "tax": 7,
   "info": "Kürzel eintippen – wird an das letzte Gericht angehängt",
   "items": [
    {
     "nr": "og",
     "name": "ohne Gemüse",
     "short": "OHNE GEMÜSE",
     "price": 0,
     "mod": true
    },
    {
     "nr": "om",
     "name": "ohne Geschmacksverstärker",
     "short": "OHNE GESCHMACKSVERSTÄRKER",
     "price": 0,
     "mod": true
    },
    {
     "nr": "oz",
     "name": "ohne Zwiebel",
     "short": "OHNE ZWIEBEL",
     "price": 0,
     "mod": true
    },
    {
     "nr": "ok",
     "name": "ohne Knoblauch",
     "short": "OHNE KNOBLAUCH",
     "price": 0,
     "mod": true
    },
    {
     "nr": "op",
     "name": "ohne Porree",
     "short": "OHNE PORREE",
     "price": 0,
     "mod": true
    },
    {
     "nr": "0c",
     "name": "nicht scharf",
     "short": "NICHT SCHARF",
     "price": 0,
     "mod": true,
     "alias": "oc"
    },
    {
     "nr": "ic",
     "name": "wenig scharf",
     "short": "WENIG SCHARF",
     "price": 0,
     "mod": true
    },
    {
     "nr": "opa",
     "name": "ohne Paprika",
     "short": "OHNE PAPRIKA",
     "price": 0,
     "mod": true
    },
    {
     "nr": "opi",
     "name": "ohne Pilze",
     "short": "OHNE PILZE",
     "price": 0,
     "mod": true
    },
    {
     "nr": "c",
     "name": "scharf",
     "short": "SCHARF",
     "price": 0,
     "mod": true
    },
    {
     "nr": "oe",
     "name": "ohne Ei",
     "short": "OHNE EI",
     "price": 0,
     "mod": true
    }
   ]
  },
  {
   "id": "lieferkosten",
   "name": "Lieferkosten",
   "tax": 7,
   "kitchen": false,
   "info": "Nummer eintippen: 1500 = 1,50 € … 3500 = 3,50 €",
   "items": [
    {
     "nr": "1500",
     "name": "Lieferkosten",
     "price": 1.5
    },
    {
     "nr": "2000",
     "name": "Lieferkosten",
     "price": 2.0
    },
    {
     "nr": "2500",
     "name": "Lieferkosten",
     "price": 2.5
    },
    {
     "nr": "3000",
     "name": "Lieferkosten",
     "price": 3.0
    },
    {
     "nr": "3500",
     "name": "Lieferkosten",
     "price": 3.5
    }
   ]
  }
 ],
 "legend": "Kennzeichnung: 1 Geschmacksverstärker · 2 Süßungsmittel · 3 Farbstoff · 4 koffeinhaltig · 5 Antioxidationsmittel · 6 Konservierungsstoff · 7 Weizenmehl · 8 Soja · K Kuhmilch · Allergene: B Krebstiere · C Eier · D Fisch · E Erdnüsse · H Schalenfrüchte"
};
