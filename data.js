/* =========================================================================
   WEIDWERK — Datenbasis
   Schusszeiten-Angaben basieren auf öffentlich zugänglichen Quellen der
   Landesjagdverbände/-jägerschaften (Stand der Recherche: Juli 2026) sowie,
   wo keine Primärquelle vorlag, auf plausiblen Näherungswerten basierend auf
   vergleichbaren Nachbarbundesländern. Einträge ohne Bestätigung sind mit
   approx:true gekennzeichnet und werden in der App als "Richtwert" markiert.
   ERSETZT NICHT die geltende Jagdverordnung deines Bundeslandes!
   ========================================================================= */

const STATES = [
  { id:'b',    name:'Burgenland',        short:'B',   lat:47.85, lon:16.52, link:'https://www.jagd-burgenland.at/jagd/info/schusszeiten/' },
  { id:'k',    name:'Kärnten',           short:'K',   lat:46.62, lon:14.31, link:'https://www.kaerntner-jaegerschaft.at/jagd-schonzeiten' },
  { id:'noe',  name:'Niederösterreich',  short:'NÖ',  lat:48.20, lon:15.62, link:'https://www.noejagdverband.at/' },
  { id:'ooe',  name:'Oberösterreich',    short:'OÖ',  lat:48.30, lon:14.29, link:'https://www.ooeljv.at/home/rund-um-die-jagd/gesetz-und-richtlinien/schuss-und-schonzeiten/' },
  { id:'sbg',  name:'Salzburg',          short:'S',   lat:47.80, lon:13.05, link:'https://www.sbg-jaegerschaft.at/jagd/jagd-heute/aktuelle-schusszeiten/' },
  { id:'stmk', name:'Steiermark',        short:'St',  lat:47.07, lon:15.44, link:'https://www.jagd-stmk.at/jagd-in-der-steiermark/jagdzeiten/' },
  { id:'t',    name:'Tirol',             short:'T',   lat:47.27, lon:11.40, link:'https://www.tjv.at/service/jagdzeiten/' },
  { id:'v',    name:'Vorarlberg',        short:'V',   lat:47.25, lon:9.75,  link:'https://www.vjagd.at/' },
  { id:'w',    name:'Wien',              short:'W',   lat:48.21, lon:16.37, link:'https://www.wien.gv.at/' },
];

// Helper to build a range object
const R = (from, to) => ({ from, to });

/* Jede Wildart hat:
   - default: { m?, w?, all? }  (Fallback, Bundesland-übergreifende Näherung)
   - overrides: { stateId: { m?, w?, all?, approx? } }
   Wird für ein Bundesland kein Override angegeben, gilt "default" und approx=true.
*/
const SPECIES = [
  {
    id:'rehwild', name:'Rehwild', latin:'Capreolus capreolus', category:'Schalenwild',
    summary:'Kleinste heimische Hirschart, Waldrand-Bewohner mit charakteristischem Sechserbock-Geweih.',
    aussehen:'Rotbraunes Sommer-, graubraunes Winterkleid, weißer „Spiegel“ am Wildbret. Böcke tragen ein meist sechsendiges Geweih, das jährlich abgeworfen und neu gebildet wird.',
    lebensraum:'Waldrand, Feldgehölz, Übergangszonen zwischen Wald und offener Flur – praktisch in ganz Österreich verbreitet, vom Flachland bis in die Bergregionen.',
    verhalten:'Meist dämmerungs- und nachtaktiv, in der Brunft („Blattzeit“, Juli/August) verteidigen Böcke ihr Territorium. Außerhalb der Brunft oft in kleinen Sprüngen.',
    kennzeichen:'Herzförmige, spitz zulaufende Fährte; Fege- und Schlagspuren an jungen Bäumen als Reviermarkierung.',
    gewicht:'15–30 kg',
    default:{ m:[R('05-01','10-31')], w:[R('08-01','12-31')] },
    overrides:{
      noe:{ m:[R('04-16','10-15')], w:[R('08-16','12-31')] },
      b:{ m:[R('04-16','10-30')], w:[R('08-16','12-31')] },
      k:{ m:[R('05-01','10-31')], w:[R('08-01','12-31')] },
      sbg:{ m:[R('05-01','10-31')], w:[R('05-01','12-31')] },
      t:{ m:[R('05-15','10-31')], w:[R('05-15','12-31')] },
      v:{ m:[R('05-15','10-31')], w:[R('05-15','12-31')], approx:true },
      stmk:{ m:[R('05-01','10-31')], w:[R('08-01','12-31')], approx:true },
    }
  },
  {
    id:'rotwild', name:'Rotwild (Rothirsch)', latin:'Cervus elaphus', category:'Schalenwild',
    summary:'Größte heimische Hirschart – bekannt für das herbstliche „Röhren“ während der Brunft.',
    aussehen:'Rotbraunes Sommer-, graubraunes Winterkleid mit hellem Spiegel. Hirsche tragen ein mit dem Alter wachsendes, verzweigtes Geweih.',
    lebensraum:'Große, zusammenhängende Waldgebiete und alpine Regionen; zieht tagsüber in Deckung, äst in der Dämmerung auf Freiflächen.',
    verhalten:'Lebt in nach Geschlechtern getrennten Rudeln außerhalb der Brunft. Die Brunft im September/Oktober ist geprägt vom lauten „Röhren“ der Hirsche.',
    kennzeichen:'Große, ovale Fährte; im Herbst weithin hörbares Röhren als sicheres Brunftzeichen.',
    gewicht:'70–220 kg (Hirsch), 60–120 kg (Tier)',
    default:{ m:[R('08-01','12-31')], w:[R('07-01','12-31')] },
    overrides:{
      noe:{ m:[R('08-01','12-31')], w:[R('07-01','12-31')] },
      b:{ m:[R('08-15','12-31')], w:[R('09-01','12-31')] },
      k:{ m:[R('08-01','12-31')], w:[R('07-01','12-31')] },
      sbg:{ m:[R('08-01','12-31')], w:[R('05-01','12-31')] },
      t:{ m:[R('08-01','12-31')], w:[R('05-15','12-31')] },
      v:{ m:[R('08-01','12-31')], w:[R('05-15','12-31')], approx:true },
      stmk:{ m:[R('08-01','12-31')], w:[R('06-01','12-31')], approx:true },
    }
  },
  {
    id:'gamswild', name:'Gamswild', latin:'Rupicapra rupicapra', category:'Schalenwild',
    summary:'Trittsicherer Bewohner alpiner Steillagen mit charakteristischen Hakenhörnern.',
    aussehen:'Ziegenartiger Wiederkäuer mit kurzen, nach hinten gebogenen Hakenhörnern bei beiden Geschlechtern. Helles Sommer-, dunkles Winterkleid mit deutlichem „Aalstrich“.',
    lebensraum:'Steile Fels- und Latschenregionen ober- und unterhalb der Baumgrenze in allen alpinen Bundesländern.',
    verhalten:'Geißen mit Kitzen leben in Rudeln, Böcke oft einzelgängerisch außerhalb der Brunft im November/Dezember. Extrem trittsicher im Steilgelände.',
    kennzeichen:'Schmale, spitze Fährte; charakteristischer Warnpfiff bei Beunruhigung.',
    gewicht:'25–45 kg',
    default:{ all:[R('07-01','12-31')] },
    overrides:{
      noe:{ all:[R('07-01','12-31')] },
      stmk:{ all:[R('08-01','12-31')] },
      k:{ all:[R('07-01','12-31')], approx:true },
      sbg:{ all:[R('07-16','12-15')] },
      t:{ all:[R('08-01','12-15')] },
      v:{ all:[R('08-01','12-15')], approx:true },
      b:{ all:[R('07-01','12-31')], approx:true },
    }
  },
  {
    id:'schwarzwild', name:'Schwarzwild (Wildschwein)', latin:'Sus scrofa', category:'Schalenwild',
    summary:'Anpassungsfähiger Allesfresser ohne allgemeine Schonzeit – wichtig für die Wildschadensvorbeugung.',
    aussehen:'Kräftiger Rüsselträger mit borstigem, dunklem Fell. Frischlinge tragen ein charakteristisches gestreiftes Jugendkleid.',
    lebensraum:'Ursprünglich Wald, mittlerweile auch verstärkt in Feldflur und Siedlungsnähe – hohe Anpassungsfähigkeit.',
    verhalten:'Nachtaktiv, lebt in Rotten (Bachen mit Frischlingen und Überläufern), Keiler meist solitär. Sehr hohe Reproduktionsrate.',
    kennzeichen:'Suhlen, Wechsel, aufgebrochener Boden durch Wühlen („Rammeln“ und „Brechen“).',
    gewicht:'50–150 kg (Keiler bis über 200 kg)',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      k:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'damwild', name:'Damwild (Damhirsch)', latin:'Dama dama', category:'Schalenwild',
    summary:'Mittelgroßer Hirsch mit typischer Schaufelbildung im Geweih und meist gefleckter Sommerdecke.',
    aussehen:'Meist hell gefleckte Sommerdecke (auch dunkle Farbvarianten möglich), Hirsch mit charakteristischem Schaufelgeweih.',
    lebensraum:'Lichte Laub- und Mischwälder; in Österreich vor allem in wärmebegünstigten Lagen und in eingerichteten Wildparks/Gattern.',
    verhalten:'Ausgeprägtes Rudeltier, Brunft im Oktober mit charakteristischem, röhrend-blökendem Ruf.',
    kennzeichen:'Kleinere, spitz-ovale Fährte als Rotwild.',
    gewicht:'40–100 kg',
    default:{ m:[R('09-01','01-15')], w:[R('09-01','01-15')] },
    overrides:{
      noe:{ m:[R('09-01','01-15')], w:[R('09-01','01-15')] },
      sbg:{ m:[R('09-16','12-31')], w:[R('08-01','12-31')] },
    }
  },
  {
    id:'muffelwild', name:'Muffelwild (Mufflon)', latin:'Ovis gmelini musimon', category:'Schalenwild',
    summary:'Eingebürgertes Wildschaf mit spiralig gedrehten Hörnern beim Widder.',
    aussehen:'Kurzhaariges rotbraunes Fell mit hellem Sattelfleck, Widder mit auffälligen, spiralförmig gedrehten Hörnern.',
    lebensraum:'Trockene, steinige Mittelgebirgslagen und lichte Wälder; in Österreich als Jagdwild eingebürgert.',
    verhalten:'Rudeltier, Brunft im Spätherbst, sehr wachsam und fluchtbereit.',
    kennzeichen:'Kleine, spitze Fährte, ähnlich Rehwild aber kompakter.',
    gewicht:'25–50 kg',
    default:{ all:[R('06-01','12-31')] },
    overrides:{
      noe:{ all:[R('06-01','12-31')] },
      sbg:{ all:[R('06-01','12-31')] },
      stmk:{ all:[R('07-01','12-31')] },
      t:{ m:[R('08-01','12-31')], w:[R('05-15','12-31')] },
    }
  },
  {
    id:'steinwild', name:'Steinwild (Alpensteinbock)', latin:'Capra ibex', category:'Schalenwild',
    summary:'Streng reglementierte hochalpine Wildziege mit mächtigen geringelten Hörnern.',
    aussehen:'Kräftiger Wildziegenkörper, Böcke mit imposanten, geringelten Hörnern, die ein Leben lang wachsen.',
    lebensraum:'Hochalpine Fels- und Blockregionen, meist über 2000 m Seehöhe.',
    verhalten:'Getrennte Rudel von Böcken und Geißen mit Kitzen, Brunft im Winter (Dezember/Jänner). Bestände sind wiederangesiedelt und unterliegen strenger Abschussplanung.',
    kennzeichen:'Nur mit behördlicher Abschussbewilligung bejagbar, in vielen Revieren zusätzlich vertraglich geregelt.',
    gewicht:'40–100 kg',
    default:{ all:[R('08-01','12-15')] },
    overrides:{
      noe:{ all:[R('08-01','12-31')] },
      sbg:{ all:[R('08-01','12-15')] },
      t:{ all:[R('08-01','12-15')] },
    }
  },
  {
    id:'murmeltier', name:'Alpenmurmeltier', latin:'Marmota marmota', category:'Haarwild',
    summary:'Geselliger Höhlenbewohner alpiner Wiesen mit typischem Pfiffwarnruf.',
    aussehen:'Gedrungener, kurzbeiniger Nager mit graubraunem, dichtem Fell.',
    lebensraum:'Almen und alpine Rasen oberhalb der Baumgrenze mit grabfähigem Untergrund für Bausysteme.',
    verhalten:'Lebt in Familienkolonien, hält von Oktober bis April Winterschlaf, warnt Artgenossen mit lautem Pfiff vor Gefahr.',
    kennzeichen:'Charakteristische Erdhügel an den Baueingängen, gut sichtbare „Beobachtungsposten“.',
    gewicht:'3–6 kg',
    default:{ all:[R('08-01','09-30')] },
    overrides:{
      noe:{ all:[R('08-16','10-31')] },
      stmk:{ all:[R('08-01','09-30')] },
      t:{ all:[R('08-15','09-30')] },
    }
  },
  {
    id:'feldhase', name:'Feldhase', latin:'Lepus europaeus', category:'Niederwild',
    summary:'Dämmerungsaktiver Bewohner der offenen Feldflur mit kräftigen Hinterläufen.',
    aussehen:'Großer Hase mit langen, schwarz gespitzten Ohren und kräftigen, langen Hinterläufen.',
    lebensraum:'Offene Feldflur, Wiesen und Ackerland mit Deckungsstrukturen wie Hecken und Rainen.',
    verhalten:'Einzelgänger, dämmerungs- und nachtaktiv, ruht tagsüber in flachen Bodenmulden („Sassen“).',
    kennzeichen:'Typische Hasenfährte mit weit vorgesetzten, länglichen Hinterlaufabdrücken.',
    gewicht:'3–6 kg',
    default:{ all:[R('10-01','12-31')] },
    overrides:{
      noe:{ all:[R('10-01','12-31')] },
      t:{ all:[R('10-01','01-15')] },
    }
  },
  {
    id:'fasan', name:'Fasan', latin:'Phasianus colchicus', category:'Federwild',
    summary:'Prächtig gefärbter Hahn und tarnfarbene Henne in der strukturreichen Feldflur.',
    aussehen:'Hahn mit langem Stoß und schillerndem, buntem Gefieder, Henne unscheinbar bräunlich gemustert zur Tarnung am Nest.',
    lebensraum:'Feldflur mit Hecken, Gebüschgruppen, Schilf- und Feuchtgebieten als Deckung.',
    verhalten:'Bodenlebend, lauter Balzruf des Hahns im Frühjahr, sucht bei Gefahr zunächst Deckung statt Flucht.',
    kennzeichen:'Deutliche Kratzspuren am Boden bei der Nahrungssuche.',
    gewicht:'1–1,7 kg',
    default:{ all:[R('10-01','12-31')] },
    overrides:{
      noe:{ all:[R('10-01','12-31')] },
      stmk:{ all:[R('10-16','12-31')] },
    }
  },
  {
    id:'rebhuhn', name:'Rebhuhn', latin:'Perdix perdix', category:'Federwild',
    summary:'Kleines Feldhuhn in Familienverbänden – vielerorts durch Lebensraumverlust stark gefährdet.',
    aussehen:'Kleines, rundliches Feldhuhn mit rostbraunem Gesichtsfleck und hufeisenförmigem Brustfleck beim Hahn.',
    lebensraum:'Strukturreiche Kulturlandschaft mit Feldrainen, Hecken und Brachflächen.',
    verhalten:'Lebt in Familienverbänden („Ketten“), sehr standorttreu, bei Gefahr auffliegend im engen Verband.',
    kennzeichen:'In vielen Revieren wegen starken Bestandsrückgangs faktisch ganzjährig geschont oder nur regional bejagbar.',
    gewicht:'300–400 g',
    default:{ all:[R('09-21','11-30')] },
    overrides:{
      noe:{ all:[R('09-21','11-30')] },
      stmk:{ all:[R('10-16','11-30')] },
    }
  },
  {
    id:'stockente', name:'Stockente', latin:'Anas platyrhynchos', category:'Federwild',
    summary:'Häufigste heimische Wildente an nahezu allen Gewässertypen.',
    aussehen:'Erpel mit auffällig grün schillerndem Kopf und weißem Halsring, Ente unscheinbar braun gemustert.',
    lebensraum:'Teiche, Flüsse, Altarme und Feuchtgebiete aller Art, auch in Siedlungsnähe.',
    verhalten:'Geselliger Schwarmvogel, teils Zug-, teils Standvogel, Nahrungssuche gründelnd an der Wasseroberfläche.',
    kennzeichen:'Charakteristische Schwimmfährte, im Flug schnelle, gerade Flugbahn.',
    gewicht:'0,9–1,5 kg',
    default:{ all:[R('09-01','12-31')] },
    overrides:{
      noe:{ all:[R('09-01','12-31')] },
      stmk:{ all:[R('09-01','12-31')] },
    }
  },
  {
    id:'fuchs', name:'Fuchs (Rotfuchs)', latin:'Vulpes vulpes', category:'Raubwild',
    summary:'Ganzjährig bejagbarer, extrem anpassungsfähiger „Gesundheitspolizist“ des Reviers.',
    aussehen:'Rotbraunes Fell, buschige, weißspitzige Rute, spitze Schnauze mit aufrechten Ohren.',
    lebensraum:'Äußerst anpassungsfähig – von tiefen Wäldern über Feldflur bis in den Siedlungsrand.',
    verhalten:'Dämmerungs- und nachtaktiv, meist Einzelgänger außerhalb der Wurfzeit, wichtige Rolle bei der Regulierung von Kleinwildbeständen und Seuchenprävention.',
    kennzeichen:'Schmale, gerade verlaufende Fährte im typischen „Schnürgang“.',
    gewicht:'5–9 kg',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'dachs', name:'Dachs', latin:'Meles meles', category:'Raubwild',
    summary:'Nachtaktiver Grabkünstler mit charakteristischer schwarz-weißer Gesichtsmaske.',
    aussehen:'Kräftiger Marder mit gedrungenem Körper und markanter schwarz-weißer Gesichtszeichnung.',
    lebensraum:'Wälder und Feldgehölze mit grabfähigem Untergrund für ausgedehnte Bausysteme („Dachsburgen“).',
    verhalten:'Nachtaktiv, hält Winterruhe, lebt oft über Generationen im selben, stark verzweigten Bau.',
    kennzeichen:'Große Baue mit typischen Erdauswürfen und angelegten „Latrinen“ in Bau-Nähe.',
    gewicht:'8–16 kg',
    default:{ all:[R('06-16','01-31')] },
    overrides:{
      noe:{ all:[R('06-16','01-31')] },
      k:{ all:[R('06-01','01-31')] },
      t:{ all:[R('07-15','02-15')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'steinmarder', name:'Steinmarder', latin:'Martes foina', category:'Raubwild',
    summary:'Nachtaktiver Kulturfolger, häufig Ursache für Marderschäden an Fahrzeugen.',
    aussehen:'Schlanker Marder mit graubraunem Fell und weißem, meist gegabeltem Kehlfleck.',
    lebensraum:'Siedlungsnähe, Scheunen, Dachböden und Ortschaften ebenso wie ländliche Gebiete.',
    verhalten:'Nachtaktiv, ausgeprägter Kulturfolger, territorial.',
    kennzeichen:'Typische fünfzehige Trittsiegel, Marderlosung an erhöhten Stellen.',
    gewicht:'1,5–2,5 kg',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'wildkaninchen', name:'Wildkaninchen', latin:'Oryctolagus cuniculus', category:'Niederwild',
    summary:'Geselliger Bausystem-Bewohner sandiger Böden – im Gegensatz zum Feldhasen ganzjährig bejagbar.',
    aussehen:'Kleiner als der Feldhase, mit kürzeren Ohren ohne schwarze Spitze und graubraunem Fell.',
    lebensraum:'Sandige, leicht grabbare Böden, Bahndämme, Wiesenränder und Deichanlagen.',
    verhalten:'Gesellig, lebt in ausgedehnten unterirdischen Bausystemen mit vielen Ein- und Ausgängen.',
    kennzeichen:'Zahlreiche Baueingänge auf engem Raum, deutlich von einzelnen Hasensassen zu unterscheiden.',
    gewicht:'1,3–2,2 kg',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'waschbaer', name:'Waschbär', latin:'Procyon lotor', category:'Raubwild',
    summary:'Invasiver Neubürger mit unverwechselbarer schwarzer Gesichtsmaske.',
    aussehen:'Charakteristische schwarze Gesichtsmaske, geringelte buschige Rute, geschickte „Hand“-Pfoten.',
    lebensraum:'Gewässernahe Wälder, zunehmend auch Siedlungsgebiete; als invasive Art in Ausbreitung.',
    verhalten:'Nachtaktiv, exzellenter Kletterer, sucht Nahrung oft an Gewässern.',
    kennzeichen:'Handähnliche Pfotenabdrücke mit fünf langen Zehen.',
    gewicht:'4–10 kg',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'marderhund', name:'Marderhund', latin:'Nyctereutes procyonoides', category:'Raubwild',
    summary:'Hundeartiger, invasiver Neubürger aus Ostasien mit dunkler Gesichtsmaske.',
    aussehen:'Gedrungener, hundeähnlicher Körperbau mit dunkler Gesichtsmaske und struppigem Fell.',
    lebensraum:'Feuchtgebiete und Auwälder; breitet sich als invasive Art in Österreich zunehmend aus.',
    verhalten:'Nachtaktiv, hält im Gegensatz zu heimischen Hundeartigen eine Winterruhe, Allesfresser.',
    kennzeichen:'Als invasive Art in den meisten Bundesländern ganzjährig ohne Schonzeit bejagbar.',
    gewicht:'4–10 kg',
    default:{ all:[R('01-01','12-31')] },
    overrides:{
      noe:{ all:[R('01-01','12-31')] },
      b:{ all:[R('01-01','12-31')] },
      stmk:{ all:[R('01-01','12-31')] },
    }
  },
  {
    id:'goldschakal', name:'Goldschakal', latin:'Canis aureus', category:'Raubwild',
    summary:'Neuzuwanderer aus Südosteuropa, größer als der Fuchs, kleiner als der Wolf.',
    aussehen:'Schlanker, hochbeiniger Wildhund mit gelblich-grauem Fell, optisch zwischen Fuchs und Wolf.',
    lebensraum:'Breitet sich seit einigen Jahren von Südosteuropa kommend in Österreich aus, bevorzugt Feuchtgebiete und offene Landschaften.',
    verhalten:'Dämmerungsaktiv, lebt paarweise oder in kleinen Familienverbänden, opportunistischer Nahrungserwerb.',
    kennzeichen:'Hundeartige Fährte, deutlich größer als Fuchs, schlanker als Wolf.',
    gewicht:'7–15 kg',
    default:{ all:[R('07-01','03-31')] },
    overrides:{
      noe:{ all:[R('07-01','03-31')] },
      k:{ all:[R('07-01','03-31')] },
      stmk:{ all:[R('10-01','03-15')] },
    }
  },
];

// Checklist default items (persisted via storage as a state-map keyed by id)
const CHECKLIST_ITEMS = [
  { id:'jagdkarte', label:'Gültige Jagdkarte mitgenommen', cat:'Dokumente' },
  { id:'jagderlaubnis', label:'Jagderlaubnis / Begehungsschein', cat:'Dokumente' },
  { id:'abschussplan', label:'Abschussplan / Freigaben geprüft', cat:'Dokumente' },
  { id:'waffe', label:'Waffe gereinigt und kontrolliert', cat:'Ausrüstung' },
  { id:'munition', label:'Passende Munition eingepackt', cat:'Ausrüstung' },
  { id:'zielfernrohr', label:'Zielfernrohr justiert / eingeschossen', cat:'Ausrüstung' },
  { id:'fernglas', label:'Fernglas / Wärmebildgerät griffbereit', cat:'Ausrüstung' },
  { id:'messer', label:'Jagdmesser & Aufbrechbesteck', cat:'Ausrüstung' },
  { id:'kleidung', label:'Witterungsgerechte Kleidung', cat:'Ausrüstung' },
  { id:'hund', label:'Jagdhund samt Schweißleine (falls benötigt)', cat:'Ausrüstung' },
  { id:'erstehilfe', label:'Erste-Hilfe-Set / Jagdapotheke', cat:'Sicherheit' },
  { id:'handy', label:'Handy geladen & Notfallkontakte gespeichert', cat:'Sicherheit' },
  { id:'standortmeldung', label:'Ansitzort einer Vertrauensperson gemeldet', cat:'Sicherheit' },
  { id:'wetter', label:'Wetter- und Winddaten gecheckt', cat:'Planung' },
  { id:'mondphase', label:'Mondphase & Dämmerungszeiten kontrolliert', cat:'Planung' },
];
