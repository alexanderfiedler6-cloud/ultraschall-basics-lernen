/* Schockraum-Sono: Falldaten.
   Jede Aufgabe nennt ihre Belege in "q" (Schlüssel aus quelle/quellen.json) und ihre Bilder in "bild"
   (IDs aus bilder/frei/lizenzen.json) bzw. "schema" (eigene Schemazeichnung in spiel/schema/).
   Aufgabentypen wie in Anki/spiele/spiele_core.js: mc, case, order, img (hotspot).
   Hotspot-Ziele: x, y in % der Bildbreite/-höhe, r in % der Bildbreite. */
(function (G) {
const FAELLE = [
  {
    id: "f1", titel: "Fahrradsturz, Blutdruck fällt", ort: "Schockraum", badge: "Morison-Finder",
    setting: "Ein Radfahrer ist frontal gegen ein Auto geprallt. Im Schockraum fällt der Blutdruck, der Puls steigt. Die Teamleitung bittet dich um die FAST.",
    aufgaben: [
      { type: "mc", head: "ZIEL DER FAST", q: ["degum_notfall2026", "rozycki1998"],
        stem: "Wonach suchst du bei der FAST in erster Linie?",
        opts: ["Nach freier Flüssigkeit im Bauch und im Herzbeutel", "Nach Rissen in Leber und Milz im Detail", "Nach Rippenbrüchen", "Nach der Größe der Nieren"], a: 0,
        x: "Die FAST sucht freie Flüssigkeit (Hämoperitoneum, Perikarderguss), keine Organdetails. Sie ist schnell und am Bett möglich [degum_notfall2026] [rozycki1998].",
        why: [null, "Organdetails kosten Zeit und sind nicht das Ziel der FAST.", "Dafür ist die FAST nicht gedacht.", "Die Nierengröße hilft im Schockraum nicht weiter."] },
      { type: "img", head: "RECHTER OBERER QUADRANT", q: ["degum_notfall2026"], schema: "fast_ruq_schema.svg",
        prompt: "Schema: Markiere die freie Flüssigkeit im rechten oberen Quadranten.",
        targets: [{ x: 22, y: 80, r: 7 }, { x: 45, y: 72, r: 7 }, { x: 60, y: 61, r: 7 }, { x: 80, y: 46, r: 7 }],
        explanation: "Freie Flüssigkeit ist schwarz (anechogen). Sie sammelt sich als Saum zwischen Leber und Niere im Morison-Pouch." },
      { type: "mc", head: "ECHTES BILD", q: [], bild: "fast_ruq_fluessigkeit",
        stem: "Worauf zeigt der Pfeil in diesem echten Bild?",
        opts: ["Auf einen schmalen schwarzen Saum zwischen Leber und Niere: freie Flüssigkeit", "Auf eine normale Nierenkapsel ohne Befund", "Auf die Gallenblase", "Auf einen Schallschatten hinter einem Stein"], a: 0,
        x: "Laut Bildbeschreibung zeigt das Bild Flüssigkeit zwischen Leber und Niere. Auch ein schmaler Saum zählt." },
      { type: "case", head: "NÄCHSTER SCHRITT", q: ["rozycki1998", "stengel2018"],
        stem: "Die FAST ist positiv, der Patient bleibt hypoton. Was tust du?",
        choices: [
          ["Den Befund sofort laut an die Teamleitung geben; über die Operation entscheidet das Team", "", "good", "Bei hypotensiven Patient:innen nach stumpfem Rumpftrauma rechtfertigt ein positiver Befund die sofortige Operation [rozycki1998]. Die Entscheidung trifft das Team."],
          ["Erst Leber und Milz in Ruhe ausmessen", "", "bad", "Bei Instabilität kostet Detaildiagnostik Zeit; die FAST beantwortet nur die Frage nach Flüssigkeit."],
          ["Den Befund für dich behalten, bis die CT fertig ist", "", "bad", "Ein positiver Befund gehört sofort ins Team."]
        ] }
    ]
  },
  {
    id: "f2", titel: "Treppensturz, stabil", ort: "Notaufnahme", badge: "Kein Freispruch",
    setting: "Eine Patientin ist eine Treppe hinuntergestürzt. Sie ist kreislaufstabil und hat Schmerzen links am Rippenbogen. Deine FAST zeigt keine freie Flüssigkeit.",
    aufgaben: [
      { type: "mc", head: "NEGATIVE FAST", q: ["stengel2018"],
        stem: "Was bedeutet die negative FAST?",
        opts: ["Verletzungen sind nicht ausgeschlossen; sie werden je nach Klinik z. B. per CT abgesichert", "Bauchverletzungen sind sicher ausgeschlossen", "Die Patientin kann ohne weitere Kontrolle nach Hause", "Eine Wiederholung der FAST ist sinnlos"], a: 0,
        x: "Eine negative Point-of-care-Sonografie schließt Verletzungen nach stumpfem Trauma nicht aus und muss abgesichert werden [stengel2018].",
        why: [null, "Genau das gilt laut Cochrane-Review nicht.", "Ohne Absicherung riskierst du eine übersehene Verletzung.", "Bei Verlauf oder neuer Klinik wird erneut geschallt."] },
      { type: "mc", head: "KINDER", q: ["stengel2018"],
        stem: "Warum ist die FAST bei Kindern besonders vorsichtig zu bewerten?",
        opts: ["Weil die Sensitivität bei Kindern gering ist", "Weil Kinder keinen Morison-Pouch haben", "Weil Ultraschall bei Kindern verboten ist", "Weil Kinder nicht in den Bauch bluten"], a: 0,
        x: "Der Cochrane-Review fand bei Kindern eine geringe Sensitivität; eine negative Untersuchung beruhigt dort noch weniger [stengel2018]." },
      { type: "mc", head: "LERNKURVE", q: ["ma2008"],
        stem: "Wie lange brauchten Assistenzärzt:innen ohne Vorerfahrung in einer Studie, bis ihre FAST-Befunde so treffsicher waren wie in der Literatur berichtet?",
        opts: ["Etwa 12 Monate, rund 35 Untersuchungen", "Einen Nachmittag", "Etwa zehn Jahre", "Drei Untersuchungen"], a: 0,
        x: "Die Treffsicherheit stieg über 18 Monate stetig und erreichte nach etwa 12 Monaten (rund 35 Untersuchungen) berichtete Werte [ma2008]. Übung und Supervision zählen." }
    ]
  },
  {
    id: "f3", titel: "Atemnot nach Rippenprellung", ort: "Schockraum", badge: "Barcode-Leser",
    setting: "Nach einem Sturz auf die rechte Brustseite wird ein Patient zunehmend kurzatmig. Du erweiterst die FAST um die Lunge (eFAST).",
    aufgaben: [
      { type: "mc", head: "M-MODE, ECHTES BILD", q: ["lichtenstein1995"], bild: "lunge_seashore",
        stem: "An dieser Stelle siehst du im M-Mode oben waagerechte Linien, unten ein körniges Muster. Was heißt das?",
        opts: ["Seashore-Zeichen: Pleuragleiten vorhanden, an dieser Stelle kein Pneumothorax", "Barcode-Zeichen: Pneumothorax", "Pleuraerguss", "B-Linien"], a: 0,
        x: "Das körnige Muster unter der Pleuralinie entsteht durch das Pleuragleiten. Pleuragleiten schließt an dieser Stelle einen Pneumothorax aus [lichtenstein1995]." },
      { type: "mc", head: "M-MODE, SCHEMA", q: ["lichtenstein1995", "lichtenstein2000"], schema: "lunge_barcode_schema.svg",
        stem: "An einer anderen Stelle sieht der M-Mode so aus (Schema). Was folgt daraus?",
        opts: ["Kein Pleuragleiten: Verdacht auf Pneumothorax, weiter nach dem Lungenpunkt suchen", "Normales Pleuragleiten", "Freie Flüssigkeit im Bauch", "Sicherer Ausschluss eines Pneumothorax"], a: 0,
        x: "Nur waagerechte Linien auch unter der Pleuralinie (Barcode-Zeichen) heißen: kein Pleuragleiten. Das passt zum Pneumothorax, beweist ihn aber nicht. Spezifisch ist der Lungenpunkt [lichtenstein2000]." },
      { type: "mc", head: "SPEZIFISCHES ZEICHEN", q: ["lichtenstein2000"],
        stem: "Welches Ultraschallzeichen gilt als spezifisch für einen Pneumothorax?",
        opts: ["Der Lungenpunkt", "B-Linien", "Das Seashore-Zeichen", "A-Linien allein"], a: 0,
        x: "Am Lungenpunkt wechseln sich Pleuragleiten und fehlendes Gleiten ab; das Zeichen ist spezifisch für den Pneumothorax [lichtenstein2000]." },
      { type: "mc", head: "EFAST UND RÖNTGEN", q: ["kirkpatrick2004"],
        stem: "Wie schnitt die eFAST beim okkulten Pneumothorax im Vergleich zur Röntgen-Thoraxaufnahme ab?",
        opts: ["Empfindlicher, bei ähnlich hoher Spezifität", "Weniger empfindlich", "Gleich empfindlich, aber viel weniger spezifisch", "Die Methoden wurden nie verglichen"], a: 0,
        x: "In der EFAST-Studie lag die Sensitivität bei 48,8 % gegenüber 20,9 % im Röntgen, beide mit hoher Spezifität [kirkpatrick2004]." }
    ]
  },
  {
    id: "f4", titel: "Atemnot auf Station", ort: "Station", badge: "BLUE-Denker",
    setting: "Eine Patientin auf der Inneren Station ist seit dem Morgen zunehmend luftnötig. Du schallst die Lunge orientierend.",
    aufgaben: [
      { type: "mc", head: "ECHTES BILD", q: ["volpicelli2012"], bild: "lunge_blinien",
        stem: "Was siehst du auf diesem Bild?",
        opts: ["B-Linien: helle, senkrechte Bänder von der Pleuralinie in die Tiefe", "A-Linien: waagerechte Wiederholungsechos", "Seashore-Zeichen im M-Mode", "Freie Flüssigkeit"], a: 0,
        x: "Senkrechte helle Bänder, die von der Pleuralinie ausgehen, sind B-Linien. Begriffe und Zeichen sind in den internationalen Empfehlungen beschrieben [volpicelli2012]." },
      { type: "img", head: "ERGUSS FINDEN", q: ["degum_thorax2026"], schema: "pleuraerguss_schema.svg",
        prompt: "Schema: Markiere den Pleuraerguss.",
        targets: [{ x: 33, y: 33, r: 10 }, { x: 22, y: 55, r: 8 }, { x: 45, y: 55, r: 8 }],
        explanation: "Der Erguss ist schwarz (anechogen) und liegt oberhalb des hellen Zwerchfells; darin schwimmt komprimierte Lunge." },
      { type: "mc", head: "DENKRAHMEN", q: ["lichtenstein2008"],
        stem: "Wozu dient das BLUE-Protokoll?",
        opts: ["Lungenultraschall-Profile helfen, die Ursache akuter Atemnot rasch einzugrenzen", "Es ersetzt die Blutgasanalyse", "Es misst die Pumpfunktion des Herzens", "Es ist ein Nierenprotokoll"], a: 0,
        x: "Im BLUE-Protokoll ordnen Lungenultraschall-Profile die akute respiratorische Insuffizienz rasch zu [lichtenstein2008]. Es ist ein Denkrahmen, keine Therapieanweisung." }
    ]
  },
  {
    id: "f5", titel: "Bauchschmerz mit 72", ort: "Notaufnahme", badge: "Aorten-Wächter",
    setting: "Ein 72-jähriger Patient kommt mit plötzlichen Bauch- und Rückenschmerzen. Du schallst die Bauchaorta quer.",
    aufgaben: [
      { type: "img", head: "ECHTES BILD", q: ["degum_notfall2026"], bild: "aorta_aaa_axial",
        prompt: "Markiere die erweiterte Bauchaorta.",
        targets: [{ x: 57, y: 64, r: 20 }],
        explanation: "Die runde, deutlich erweiterte Struktur in der Bildmitte ist die Aorta mit Aneurysma; der graue Anteil an der Wand ist Thrombus. Im Lösungsbild ist der Durchmesser von Außenwand zu Außenwand eingezeichnet.",
        loesung: "aorta_aaa_axial_beschriftet" },
      { type: "case", head: "NÄCHSTER SCHRITT", q: ["degum_notfall2026"],
        stem: "Du siehst eine deutlich erweiterte Aorta bei einem Patienten mit Bauchschmerz. Was tust du?",
        choices: [
          ["Sofort die Oberärztin bzw. den Oberarzt informieren und den Befund dokumentieren", "", "good", "Ein sonografischer Verdacht auf Aortenaneurysma bei Schmerzen gehört sofort in die Supervision; das weitere Vorgehen entscheidet das Team."],
          ["Den Patienten erst einmal warten lassen und später nachschallen", "", "bad", "Ein Aneurysma bei Bauchschmerz duldet keinen Aufschub."],
          ["Den Befund nicht erwähnen, weil du dir unsicher bist", "", "bad", "Gerade bei Unsicherheit holst du dir Supervision."]
        ] }
    ]
  },
  {
    id: "f6", titel: "Kolik rechts", ort: "Notaufnahme", badge: "Abdomen-Profi",
    setting: "Ein Patient hat kolikartige Schmerzen rechts. Du schallst systematisch Niere und Gallenblase.",
    aufgaben: [
      { type: "order", head: "KNOBOLOGY", q: ["degum_abdomen2026"],
        frage: "Bring die Schritte zur Bildoptimierung in eine bewährte Reihenfolge.",
        items: ["Passende Sonde und Voreinstellung wählen", "Eindringtiefe so einstellen, dass das Zielorgan ganz zu sehen ist", "Verstärkung (Gain) anpassen, bis Flüssigkeit schwarz ist", "Fokus auf Höhe des Zielorgans legen"],
        x: "Gerätebedienung und Bildoptimierung über Tiefe, Gain, Fokus und Frequenz gehören zum DEGUM-Grundkurs [degum_abdomen2026]. Die Reihenfolge ist eine bewährte Lernhilfe, keine feste Regel." },
      { type: "mc", head: "ECHTES BILD", q: ["degum_notfall2026"], bild: "niere_hydro",
        stem: "Was fällt an dieser Niere auf?",
        opts: ["Erweitertes Kelchsystem: Zeichen eines Harnstaus", "Normalbefund", "Eine einfache Nierenzyste", "Ein Nierenstein mit Schallschatten"], a: 0,
        x: "Der schwarze, erweiterte Kelch spricht für einen Harnstau (Hydronephrose). Nieren und ableitende Harnwege gehören zur fokussierten Notfallsonografie [degum_notfall2026]." },
      { type: "mc", head: "ECHTES BILD", q: ["degum_abdomen2026"], bild: "galle_steine",
        stem: "Woran erkennst du auf diesem Bild die Gallensteine?",
        opts: ["Helle Struktur mit dunklem Schallschatten dahinter", "Schwarze Flüssigkeit in der Gallenblase", "Verdickte Bauchwand", "Vergrößerte Leber"], a: 0,
        x: "Steine sind echoreich und werfen einen Schallschatten; schwarz ist die normale Galle. Sludge liegt als graues Material am Boden." }
    ]
  }
];
if (typeof module !== "undefined" && module.exports) module.exports = FAELLE; else G.FAELLE = FAELLE;
})(typeof window !== "undefined" ? window : globalThis);
