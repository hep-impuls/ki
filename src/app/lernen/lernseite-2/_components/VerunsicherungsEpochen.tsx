"use client";

import { useEffect, useState } from "react";
import {
  leseSpurenIndices,
  merkeSpur,
  SPUR_EVENT,
  zieheSpurenAusCloud,
} from "../_lib/spuren";
import KartenAktion from "./KartenAktion";
import GewichtungWahl from "./GewichtungWahl";
import InfoPunkt from "./InfoPunkt";
import { GlossarText } from "./Glossar";
import { melde } from "../_lib/auswertung";
import { merkeInhalt } from "../_lib/inhalte";
import { zieheGewichtungAusCloud } from "../_lib/gewichtung";
import { zeigeBeimOeffnen } from "../_lib/scrollen";
import { merkeVertiefung } from "../_lib/vertiefung";
import BildZoom, { type TourStop } from "../philosophische-perspektive/_components/BildZoom";

/**
 * VerunsicherungsEpochen — «Philosophie in Zeiten der Verunsicherung».
 * Acht Epochen-Panels, je mit zwei Kunstwerken (frei zoombar via BildZoom) und
 * drei aufklappbaren, bewertbaren Bausteinen: Technologie, Verunsicherung,
 * Philosophie. Jeder Baustein: ausführlicher, belegter Text (mit Quellen-
 * Verweisen) + «Mehr lesen» + «Das verfolge ich weiter» + eine Bewertung.
 * Fachbegriffe werden per Glossar gehovert.
 */

const SPUR = "philosophische-perspektive:epochen";

interface Quelle {
  label: string;
  url: string;
}
interface Bild {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  /** Hintergrund zum Bild (Infopoint unter der Bildunterschrift):
   *  Künstler, Entstehung, Anlass. */
  hintergrund: string;
  /** Kuratierte «Führung» durchs Bild (anklickbare Stellen im Zoom-Viewer). */
  tour?: TourStop[];
  /** Abschluss-Stopp der Führung: verknüpft das Bild mit Technik &
   *  Verunsicherung der Epoche. */
  contextNote?: string;
}
interface Baustein {
  text: string;
  mehr: string;
  quellen: Quelle[];
}
interface Epoche {
  epoche: string;
  span: string;
  lead: string;
  /** Vertiefung im Kopf-Akkordeon «Mehr wissen» — ordnet die Epoche ein. */
  leadMehr: string;
  bilder: [Bild, Bild];
  technologie: Baustein;
  verunsicherung: Baustein;
  philosophie: Baustein;
}

const BAUSTEINE = [
  {
    key: "technologie" as const,
    label: "Technologie",
    icon: "memory",
    gewPrefix: "philosophische-perspektive:technikwert",
    gewFrage: "Was hältst du von dieser Technologie?",
    gewStufen: [
      "bin froh, gibt es sie",
      "hat für mich keine Bedeutung",
      "hätte nie eingeführt werden sollen",
    ] as [string, string, string],
  },
  {
    key: "verunsicherung" as const,
    label: "Verunsicherung",
    icon: "psychology_alt",
    gewPrefix: "philosophische-perspektive:verunsicherung-heute",
    gewFrage: "Verunsichert dich das noch heute?",
    gewStufen: ["verunsichert mich noch heute", "ein wenig", "gar nicht mehr"] as [
      string,
      string,
      string,
    ],
  },
  {
    key: "philosophie" as const,
    label: "Philosophie",
    icon: "menu_book",
    gewPrefix: "philosophische-perspektive:philo-hilft",
    gewFrage: "Wie geht es dir mit dieser Sichtweise?",
    gewStufen: [
      "hilft mir auch heute",
      "hatte ich noch nie so überlegt",
      "macht für mich keinen Sinn",
    ] as [string, string, string],
  },
];

const w = (lemma: string): string => `https://de.wikipedia.org/wiki/${lemma}`;

const EPOCHEN: Epoche[] = [
  {
    epoche: "Antike",
    span: "Athen & Rom · ~500 v.–500 n. Chr.",
    lead: "Lange war klar, wer bestimmt: Wer in eine vornehme Familie geboren wurde, hatte das Sagen. Und was die alten Göttergeschichten erzählten, glaubte man einfach. In den griechischen Städten und in Rom bricht das auf. Regeln macht jetzt nicht mehr der Himmel, sondern eine Versammlung von Menschen, und wer etwas erreichen will, muss es begründen. Das ist eine grosse Freiheit. Und es ist unbequem: Wenn man alles begründen kann, kann man auch alles anzweifeln. Wem soll man dann noch glauben?",
    leadMehr:
      "«Antike» ist ein Sammelname für weit über tausend Jahre, von etwa 800 v. Chr. bis zum Ende des Römischen Reiches im Westen um 500 n. Chr. In dieser Zeit entsteht überraschend viel, was uns heute normal vorkommt: Abstimmungen, Gesetze, die man nachlesen kann, das Theater, die Geometrie, die Philosophie. Trotzdem war das keine gerechte Welt. Die schwere Arbeit machten zu einem grossen Teil Sklaven, Frauen durften nicht mitbestimmen, und wenn die alten Texte «alle Bürger» sagen, sind damit nur die freien Männer der Stadt gemeint. Geblieben ist eine Idee: Man kann die Welt selber verstehen und nachprüfen, statt sie einfach hinzunehmen.",
    bilder: [
      {
        src: "/art/athens.jpg",
        alt: "Raffaels Fresko «Die Schule von Athen»",
        caption: "Die Denker der Antike, versammelt im Gespräch",
        credit: "Raffael, «Die Schule von Athen», 1509–1511 · gemeinfrei",
        hintergrund:
          "Raffael (1483–1520) gehört zu den bedeutendsten Malern der italienischen Hochrenaissance und schuf dieses Fresko zwischen 1509 und 1511 für die Bibliothek von Papst Julius II. im Vatikan. Es zeigt keine reale Szene, sondern versammelt in einer idealen Halle über fünfzig Denker der Antike. Im Zentrum stehen Platon und Aristoteles, umgeben von Figuren, die traditionell als Sokrates, Pythagoras, Euklid, Ptolemäus und Diogenes gedeutet werden. Viele weitere Zuordnungen sind in der Forschung allerdings unsicher oder umstritten. Am rechten Rand hat sich Raffael selbst ins Bild gemalt.",
        contextNote:
          "Raffaels Halle der Denker ist ein Rückblick der Renaissance auf die Antike und ein Bild ihrer Antwort auf eine tiefe Verunsicherung. Als in Athen der Mythos seine bindende Kraft verlor und die Sophisten lehrten, dass sich jede Behauptung gegen Bezahlung überzeugend vertreten lässt, drohte Wahrheit zur blossen Rhetorik zu werden. Aristoteles bündelte die Gegenkraft zu einer Methode, beobachten, ordnen, begründen. Genau diese Schablone feiert Raffael, indem er die Denker aller Zeiten in einer Halle versammelt.",
        tour: [
          {
            x: 50,
            y: 45,
            zoom: 1,
            title: "Die versammelte Philosophie",
            text: "Raffael malt 1509–1511 im Vatikan eine ideale Halle, in der sich die Denker aller Zeiten begegnen. Es ist kein realer Ort und keine reale Szene, sondern ein Bild des Denkens selbst. Es ist die Antike, wie die Renaissance sie als ihr eigenes Fundament verehrte.",
          },
          {
            /* Der Fokusring sass im Himmel über dem Torbogen. Jetzt in der Lücke
               zwischen den beiden, auf Aristoteles' flacher Hand — die Geste,
               die der Text nennt. Beide Gesichter bleiben frei. */
            x: 51.3,
            y: 47.5,
            zoom: 2.6,
            title: "Platon und Aristoteles",
            text: "Im Zentrum steht der Grundkonflikt der Erkenntnis in einer einzigen Geste. Platon zeigt mit dem Finger nach oben, in die Welt der ewigen Ideen. Aristoteles hält die Hand flach über den Boden, zur beobachtbaren Wirklichkeit. Genau hier beginnt die Schablone, die später die gesamte Wissenschaft trägt.",
          },
          {
            /* Sass auf dem Wandrelief über der Gruppe. Jetzt auf Sokrates'
               ausgestreckter Hand, mit der er die Argumente abzählt. */
            x: 35.5,
            y: 47,
            zoom: 2.8,
            title: "Sokrates im Gespräch",
            text: "Die Figur links im olivgrünen Gewand gilt als Sokrates. Umringt von Zuhörern zählt er an den Fingern seine Argumente ab und führt sein Frage-und-Antwort-Spiel vor. Diese Methode, alles so lange zu hinterfragen, bis scheinbare Gewissheiten zerbrechen, machte ihn zur unbequemsten Figur Athens und kostete ihn das Leben.",
          },
          {
            /* Sass auf dem Rücken eines zuschauenden Jugendlichen. Jetzt auf
               der Tafel, auf der Euklids Zirkel aufsetzt. */
            x: 79,
            y: 75,
            zoom: 2.8,
            title: "Der Geometer an der Tafel",
            text: "Rechts beugt sich ein Gelehrter mit dem Zirkel über eine Tafel und führt Jugendlichen einen geometrischen Beweis vor, meist als Euklid gedeutet, manchmal als Archimedes. Die Szene feiert ein neues Ideal, Wissen, das nicht behauptet, sondern Schritt für Schritt bewiesen und darum von jedem nachvollzogen werden kann.",
          },
        ],
      },
      {
        src: "/art/sokrates.jpg",
        alt: "Jacques-Louis David, «Der Tod des Sokrates»",
        caption: "Sokrates, zum Tod verurteilt, bleibt seiner Überzeugung treu",
        credit: "Jacques-Louis David, «Der Tod des Sokrates», 1787 · gemeinfrei",
        hintergrund:
          "Jacques-Louis David (1748–1825) war der führende Maler des französischen Klassizismus und malte dieses Werk 1787 in Paris, zwei Jahre vor der Französischen Revolution. Der klare und strenge Aufbau ist typisch für den Klassizismus, der sich die Antike zum Vorbild nahm. Dargestellt ist die letzte Stunde des griechischen Philosophen Sokrates im Jahr 399 v. Chr., als er in Athen zum Tod durch den Schierlingsbecher verurteilt ist. Aufrecht und gefasst greift er nach dem Becher und belehrt zugleich seine erschütterten Schüler. Am Fussende des Bettes sitzt der greise Platon, der das Gespräch später überlieferte. David nutzt die Szene als Lehrstück über Standhaftigkeit gegenüber ungerechter Macht.",
        contextNote:
          "Der Tod des Sokrates zeigt die Verunsicherung der Antike in einem einzigen Bild, eine Stadt, die ihren klügsten und unbequemsten Frager zum Tode verurteilt, weil der alte Mythos nicht mehr trägt und jede Gewissheit wankt. Die Antwort der Epoche war nicht, das Fragen zu verbieten, sondern es zu ordnen. Aus der sokratischen Methode und der Systematik des Aristoteles entstand das Fundament der Wissenschaft.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Die letzte Stunde",
            text: "399 v. Chr., eine Gefängniszelle in Athen. David malt den Moment, kurz bevor Sokrates den Giftbecher trinkt. Es ist ein Lehrstück über Standhaftigkeit. Der klare, gefasste Held ist von erschütterten Freunden umgeben. Die strenge Komposition zeigt, dass es um Haltung geht, nicht um Rührung.",
          },
          {
            x: 62,
            y: 32,
            zoom: 2.6,
            title: "Der Finger nach oben",
            text: "Noch im Sterben unterrichtet Sokrates weiter. Mit der einen Hand greift er nach dem Becher, mit der anderen hebt er den Finger nach oben, zu dem, was grösser ist als der eigene Tod, das Argument, die Wahrheit. Selbst die Hinrichtung wird zur letzten philosophischen Lektion.",
          },
          {
            x: 47,
            y: 47,
            zoom: 2.8,
            title: "Der Becher",
            text: "Fast beiläufig, ohne hinzusehen, greift Sokrates nach dem Schierlingsbecher. Der Vollstrecker im roten Gewand wendet das Gesicht ab und fasst sich an den Kopf. Er kann nicht mit ansehen, was er tun muss. Der Kontrast macht die Fassung des Verurteilten umso grösser.",
          },
          {
            x: 18,
            y: 56,
            zoom: 2.6,
            title: "Platon am Fussende",
            text: "Gefasst, in sich gekehrt sitzt am Fussende der greise Platon, obwohl er an jenem Tag historisch gar nicht anwesend war. David setzt ihn bewusst dazu, denn er wird das Gespräch aufschreiben und über zwei Jahrtausende weitertragen. Ohne diese Überlieferung wüssten wir von Sokrates fast nichts.",
          },
        ],
      },
    ],
    technologie: {
      text: "Zwei Erfindungen treiben den Wandel. Um 800 v. Chr. übernehmen die Griechen von den Phöniziern die Buchstabenschrift, rund zwei Dutzend Zeichen. Geschrieben wurde hier schon früher: Die Paläste der mykenischen Zeit führten ihre Listen in einer Silbenschrift mit etwa 90 Lautzeichen, dazu 160 Bildzeichen für Waren. Um 1200 v. Chr. gingen die Paläste unter und die Schrift mit ihnen; vierhundert Jahre lang wird in Griechenland nicht geschrieben. Das Alphabet ist darum kein vereinfachtes Erbe, sondern ein Neuanfang. Lernen kann es trotzdem nicht jeder: Es gibt keine Schulpflicht und keine Schulhäuser, unterrichtet wird beim Lehrer zuhause. Dazu kommen Münzen, in Lydien um 650, in griechischen Städten wie Aigina um 550 v. Chr. Vorher bezahlte man mit abgewogenem Silber: Barren, Schmuck, Bruchstücke, von denen man je nach Warenwert ein Stück abtrennte und auf die Waage legte. Eine Münze muss man nicht wiegen, man zählt sie und sie gilt gleich viel, egal in wessen Hand sie liegt. So werden Werte zählbar, teilbar und weitergebbar. Durchgesetzt hat sich beides, weil eine Welt voller Häfen und Händler Verträge, Notizen und ein zuverlässiges Zahlungsmittel brauchte.",
      mehr: "Wie das im Alltag aussah, zeigt Athen. Solons Gesetze standen auf hölzernen Tafeln, die drehbar an Pflöcken befestigt waren, etwa wie ein Kartenständer, und jeder konnte sie einsehen. Wer lesen konnte, war nicht mehr darauf angewiesen, dass ihm jemand vorlas und dabei die Wahrheit sagte, sondern konnte selber nachschauen, was gilt. Auf der Agora wurde dann darüber gestritten. Im Hafen Piräus prüften Händler Verträge und zahlten mit den silbernen «Eulen», wie man Athens Münzen nach ihrem Münzbild nannte. Das Silber dafür kam aus den Bergwerken von Laurion. Als dort ab 483 v. Chr. mehr Silber anfiel, wollten die Athener den Überschuss unter sich aufteilen. Themistokles überzeugte sie, davon Kriegsschiffe zu bauen. Wenige Jahre später retteten genau diese Schiffe die Stadt gegen die Perser. Und noch etwas verschob sich: Wer schreiben und rechnen konnte, kam voran, auch ohne vornehme Familie. Nicht mehr nur die Herkunft zählte, sondern das Können.",
      quellen: [
        { label: "Griechisches Alphabet (Wikipedia)", url: w("Griechisches_Alphabet") },
        { label: "Linearschrift B (Wikipedia)", url: w("Linearschrift_B") },
        { label: "Dunkle Jahrhunderte (Wikipedia)", url: w("Dunkle_Jahrhunderte_(Antike)") },
        { label: "Altgriechische Münzen (Wikipedia)", url: w("Altgriechische_Münzen") },
        { label: "Hacksilber (Wikipedia)", url: w("Hacksilber") },
        { label: "Solon (Wikipedia)", url: w("Solon") },
        { label: "Perserkriege (Wikipedia)", url: w("Perserkriege") },
      ],
    },
    verunsicherung: {
      text: "Wer seine Stellung von Geburt hatte, verliert den Boden. In Athen (ab etwa 500 v. Chr.) und in Rom entscheiden Abstimmungen, Ämter und öffentliche Reden, nicht mehr allein die Familie. Wer gut reden kann, kommt nach oben. Genau da setzen die Sophisten an. Sie ziehen von Stadt zu Stadt und bringen jungen Männern gegen Bezahlung bei, wie man eine Rede aufbaut und ein Publikum überzeugt. Ihre Kernbotschaft ist heikel: Zu jeder Sache lässt sich genauso gut das Gegenteil begründen. Damit steht eine unangenehme Frage im Raum: Wenn sich alles begründen lässt, gilt dann überhaupt noch etwas? Der Prozess gegen Sokrates (399 v. Chr.), der mit dem Todesurteil endet, zeigt, wie nervös eine verunsicherte Stadt reagiert.",
      mehr: "Der Redelehrer Protagoras brachte die neue Lage auf einen Satz: Der Mensch sei «das Mass aller Dinge». Gemeint ist, dass nicht die Götter festlegen, was wahr und richtig ist, sondern die Menschen selbst. Protagoras war ein gefragter Lehrer und nahm hohe Honorare. Für viele Athener klang das nach Freiheit, für andere so, als würde der Boden unter ihren Füssen weich. Wie gereizt die Stimmung war, zeigt der Prozess von 399 v. Chr. Rund 500 ausgeloste Bürger sassen als Gericht zusammen und vor ihnen verteidigte sich der siebzigjährige Sokrates. Als er nach dem Schuldspruch selber eine Strafe vorschlagen sollte, schlug er zuerst allen Ernstes eine Belohnung vor, Gratisessen auf Staatskosten, und liess sich dann nur zu einer Geldbusse herab. Das Gericht entschied auf den Giftbecher. Dazu muss man wissen, dass Athen kurz zuvor einen langen Krieg verloren und die Gewaltherrschaft der Dreissig Tyrannen erlebt hatte. Eine erschöpfte Stadt erträgt es schlecht, wenn jemand ihre letzten Gewissheiten in Frage stellt. Diese Angst, dass am Ende gar nichts mehr sicher ist, kehrt in jeder Umbruchszeit wieder.",
      quellen: [
        { label: "Sophisten (Wikipedia)", url: w("Sophisten") },
        { label: "Sokrates, Prozess und Tod (Wikipedia)", url: w("Sokrates") },
      ],
    },
    philosophie: {
      text: "Aristoteles (384–322 v. Chr.) setzt dem etwas anderes entgegen: genau hinschauen, unterscheiden, ordnen und dann Schritt für Schritt weiterdenken. Wer den ersten Satz annimmt, muss auch den nächsten annehmen, sonst widerspricht er sich selbst. Diese Kunst des sauberen Schliessens heisst Logik. Nicht wer am besten redet, soll recht haben, sondern wer am besten begründet. Davon lebt die Schule heute noch: Jedes «beweis es» und jede Aufgabe, die eine Begründung verlangt, kommt von hier. Auch dass ein Widerspruch ein Fehler ist und nicht Geschmackssache, ist diese Idee.",
      mehr: "Aristoteles sammelte zuerst und ordnete dann. In einer Lagune auf der Insel Lesbos untersuchte er Fische, Kraken und Seeigel und beschrieb, wie sie gebaut sind. Seine Schule trug die Verfassungen von 158 griechischen Städten zusammen. In Athen unterrichtete er im Lykeion; nach dessen Wandelhalle, dem «Peripatos», wurde seine Schule später benannt. Aus dem vielen Material zog er Regeln des Schliessens. Ein Beispiel: Alle Menschen sind sterblich. Sokrates ist ein Mensch. Also ist Sokrates sterblich. Das stimmt, egal wer es sagt, egal wie sympathisch oder mächtig diese Person ist. Genau das war die Antwort an die Redekünstler: Ein Schluss stimmt oder stimmt nicht, geschicktes Reden ändert daran nichts. Über arabische Gelehrte und mittelalterliche Klosterschulen kam diese Haltung bis in unsere Schulzimmer.",
      quellen: [
        { label: "Aristoteles (Wikipedia)", url: w("Aristoteles") },
        { label: "Logik (Wikipedia)", url: w("Logik") },
      ],
    },
  },
  {
    epoche: "Zerbrechen der Ordnung",
    span: "Spätantike & Mittelalter · ~400–1400",
    lead: "Rom zerfällt und mit den Strassen, Städten und Gesetzen wankt die ganze Weltordnung. Was tausend Jahre selbstverständlich schien, löst sich auf: Handel schrumpft, Städte leeren sich, Wissen zieht sich in die Klöster zurück. Die Menschen suchen einen neuen Halt und finden ihn nicht mehr im Reich, sondern im Glauben.",
    leadMehr:
      "Der Übergang von der Spätantike ins Mittelalter dauert Jahrhunderte und verläuft nicht überall gleich: Während im Westen die römische Ordnung zerfällt, blühen das oströmische (byzantinische) Reich und wenig später die islamische Welt kulturell auf und bewahren viel antikes Wissen. Im lateinischen Europa wird die Kirche zur wichtigsten Klammer. Sie bietet Schrift, Recht, Zeitrechnung und Trost. «Mittelalter» ist ein Sammelbegriff für verschiedene Jahrhunderte, nicht für die pauschal «dunkle Zeit», als die es oft dargestellt wird.",
    bilder: [
      {
        src: "/art/rom.jpg",
        alt: "Die Plünderung Roms durch die Barbaren",
        caption: "Im Jahr 410 wird Rom geplündert und für viele bricht die Welt zusammen",
        credit: "Joseph-Noël Sylvestre, «Die Plünderung Roms», 1890 · gemeinfrei",
        hintergrund:
          "Joseph-Noël Sylvestre (1847–1926) war ein französischer Maler des akademischen Historismus, der sich auf grosse Szenen aus der Antike spezialisierte. Er malte dieses Historiengemälde 1890, also fast 1500 Jahre nach dem dargestellten Ereignis. Zu sehen ist die Plünderung Roms im Jahr 410, als die Westgoten die Stadt eroberten. Im Zentrum reisst ein Krieger die Marmorstatue eines römischen Kaisers vom Sockel, ein Sinnbild für den Sturz der alten Ordnung. Weil das Werk so spät entstand, sagt es mehr über die Untergangsängste des 19. Jahrhunderts aus als über das Jahr 410.",
        contextNote:
          "Der Fall Roms ist die Verunsicherung dieser Epoche in Reinform. Als die Westgoten 410 die «ewige Stadt» plünderten, brach für die Zeitgenossen nicht nur eine Hauptstadt, sondern eine ganze Weltordnung zusammen. Man rang um Schuld und Sinn, Heiden wie Christen. Augustinus gab darauf mit dem «Gottesstaat» die Orientierung. Nicht das irdische Reich trägt, sondern eine unsichtbare, geistige Ordnung.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Sylvestre, 1890",
            text: "Ein grosses Historiengemälde des 19. Jahrhunderts inszeniert die Plünderung Roms im Jahr 410. Vor brennender Kulisse stürmen die Westgoten die Stadt. Der Maler trifft damit ein Gefühl, das seine eigene, umbruchsreiche Zeit umtrieb, die Angst vor dem Ende einer Zivilisation.",
          },
          {
            x: 52,
            y: 26,
            zoom: 2.2,
            title: "Der Sturz des Kaisers",
            text: "Ein Krieger klettert an der weissen Marmorstatue eines römischen Kaisers hoch und legt ihr ein Seil um den Hals. Nicht ein Mensch wird gestürzt, sondern das Sinnbild der Macht selbst, buchstäblich vom Sockel gerissen. So sichtbar zerbricht eine Ordnung, die 800 Jahre unantastbar schien.",
          },
          {
            x: 50,
            y: 84,
            zoom: 2.2,
            title: "Viele Hände am Seil",
            text: "Unten ziehen zahlreiche Krieger gemeinsam an einem Seil, um das Standbild zu Fall zu bringen. Die alte Weltordnung stürzt nicht von selbst. Sie wird von vielen Händen aktiv niedergerissen, Geschichte als Werk von Menschen, nicht von Schicksal.",
          },
        ],
      },
      {
        src: "/art/augustine.jpg",
        alt: "Der heilige Augustinus",
        caption: "Augustinus verlegt den Halt vom äusseren Reich nach innen",
        credit: "Philippe de Champaigne, «Der heilige Augustinus», um 1645 · gemeinfrei",
        hintergrund:
          "Philippe de Champaigne (1602–1674) war ein aus Brüssel stammender Maler, der zu den wichtigsten Vertretern des französischen Barock zählte. Er malte den heiligen Augustinus um 1645. Dargestellt ist der Kirchenvater Augustinus von Hippo (354–430), einer der einflussreichsten Denker des frühen Christentums, hier am Schreibpult in bischöflicher Kleidung. Seine klassischen Attribute sind das Buch, das flammende Herz und der Lichtstrahl von oben. Das ganze Bild ist auf eine Aussage hin gebaut, nämlich dass die Wahrheit von innen und von oben kommt und nicht aus der äusseren Welt.",
        contextNote:
          "Champaignes Augustinus verkörpert die Antwort auf einen epochalen Schock. Als Rom 410 fiel und mit dem Reich für viele die Weltordnung selbst zusammenbrach, verlegte Augustinus den Halt vom äusseren Reich ins Innere des Menschen und in den Glauben. Wahrheit und Orientierung findet man nicht mehr in der vergänglichen Macht, sondern in Gewissen, Erinnerung und Zuwendung zu Gott. Diese nach innen gewandte Ordnung prägte das Abendland ein Jahrtausend lang.",
        tour: [
          {
            x: 50,
            y: 40,
            zoom: 1,
            title: "Champaigne, um 1645",
            text: "Der barocke Maler zeigt Augustinus als Bischof am Schreibpult, umgeben von seinen Sinnbildern, dem Buch, dem brennenden Herzen und einem Lichtstrahl von oben. Das ganze Bild ist um eine Frage gebaut: Woher kommt die Wahrheit?",
          },
          {
            // Flamme, Herz und Hand liegen rechts oben; am Bild ausgemessen
            // (Herzmitte 90/30, das ganze Motiv zentriert 86/30).
            x: 86,
            y: 30,
            zoom: 2.4,
            title: "Das brennende Herz",
            text: "In seiner Hand hält Augustinus ein flammendes Herz, sein bekanntestes Attribut. Es steht für eine leidenschaftliche Suche nach Wahrheit, die nicht im kühlen Verstand, sondern im Innersten des Menschen brennt. Die Wahrheit kommt für ihn nicht von aussen, sondern von innen.",
          },
          {
            x: 45,
            y: 18,
            zoom: 2.2,
            title: "Der Strahl der Wahrheit",
            text: "Von oben fällt ein heller Strahl auf Augustinus, dem sein Blick entgegengeht. Er verkörpert Augustins Überzeugung, dass wahre Erkenntnis eine Art göttliche «Erleuchtung» ist. Der Mensch findet die Wahrheit, indem er sich nach innen und nach oben wendet.",
          },
        ],
      },
    ],
    technologie: {
      text: "Hier verunsichert nicht neue, sondern verlorene Technik. Mit dem Weströmischen Reich (476 n. Chr.) verfallen Fernstrassen, Aquädukte, das Münzwesen und die staatliche Verwaltung. Fähigkeiten wie Betonbau in römischer Qualität gehen für Jahrhunderte verloren. Die Welt wird kleiner, langsamer und unsicherer. Verloren gingen diese technischen und organisatorischen Fähigkeiten, weil ihre Grundlage wegbrach: Ohne Zentralmacht, Steuern und Fernhandel unterhielt niemand mehr die Strassen und die Münzprägung schrumpfte auf einen Bruchteil. Technik überlebt nur mit ihrer wirtschaftlichen und politischen Basis.",
      mehr: "Rom selbst zeigt den Absturz in Zahlen: Die Stadt zählte auf ihrem Höhepunkt gegen eine Million Einwohnerinnen und Einwohner und schrumpfte nach Kriegen und Plünderungen auf wenige Zehntausend. Als die Ostgoten die Stadt 537 belagerten, zerstörten sie die Wasserleitungen. Brunnen und Thermen versiegten und das Leben zog sich auf Dauer ans Ufer des Tibers zurück, wo man Wasser holen konnte. Die gewaltige Betonkuppel des Pantheons blieb über tausend Jahre unübertroffen: Niemand hätte sie mehr bauen können. Zur gleichen Zeit begann die Rettung im Kleinen. Der Gelehrte Cassiodorus gründete um 550 in Süditalien das Kloster Vivarium, in dem Mönche antike Handschriften abschrieben, und bald gehörte dieses Kopieren in vielen Klöstern zum Tagewerk. Was wir heute von Cicero oder Vergil lesen, ist fast ausnahmslos durch solche Schreibstuben gegangen. Eine Zivilisation kann eben nicht nur Neues erfinden, sie kann Können auch wieder verlieren.",
      quellen: [
        { label: "Untergang des Weströmischen Reiches (Wikipedia)", url: w("Untergang_des_Weströmischen_Reiches") },
        { label: "Gotenkrieg (535–554) (Wikipedia)", url: w("Gotenkrieg_(535–554)") },
        { label: "Skriptorium (Wikipedia)", url: w("Skriptorium") },
      ],
    },
    verunsicherung: {
      text: "Betroffen sind alle, besonders die städtischen Eliten: Wer sich auf Rom und seine Ordnung verlassen hatte, steht plötzlich ohne Schutz da. Nach der Plünderung Roms 410 durch die Westgoten geben viele den Christen die Schuld. Sie hätten mit dem Abfall von den alten Göttern das Unglück heraufbeschworen.",
      mehr: "Wie tief der Schock sass, zeigt der Gelehrte Hieronymus, der fern in Bethlehem an seiner Bibelübersetzung arbeitete: Als ihn die Nachricht erreichte, schrieb er, die Stimme stocke ihm und vor Schluchzen könne er nicht weiterdiktieren: Eingenommen sei die Stadt, die zuvor die ganze Welt besiegt hatte. Übers Meer flohen ausgeplünderte Senatorenfamilien nach Nordafrika, wo manche als Bittsteller in Hippo ankamen, der Bischofsstadt des Augustinus. Dort hörte er beide Vorwürfe: Die Anhänger der alten Götter gaben dem Christengott die Schuld und die Christen fragten, warum er sie nicht geschützt hatte. Augustinus antwortete nicht mit einer schnellen Streitschrift, sondern arbeitete von 413 bis 426 an den zweiundzwanzig Büchern seines «Gottesstaats». Dass eine Katastrophe sofort einen Schuldigen braucht, hat sich seither kaum geändert, es wechseln nur die Adressaten.",
      quellen: [
        { label: "Plünderung Roms (410) (Wikipedia)", url: w("Plünderung_Roms_(410)") },
        { label: "De civitate Dei (Wikipedia)", url: w("De_civitate_Dei") },
      ],
    },
    philosophie: {
      text: "Augustinus (354–430) verlegt den Halt vom äusseren Reich nach innen: Nicht Mauern und Macht tragen, sondern Glaube, Gewissen und Erinnerung. Er unterscheidet den vergänglichen irdischen Staat vom bleibenden «Gottesstaat» und deutet die Geschichte als Heilsweg. Die zwei Staaten sind für ihn nicht einfach Kirche und Politik, sondern zwei Gemeinschaften, die sich danach scheiden, woran ihr Herz hängt. Alltagssprachlich lebt das bis heute fort in «hör auf dein Gewissen» und «geh in dich».",
      mehr: "Augustinus wusste, wovon er sprach, denn sein eigenes Leben war ein einziger Umweg: aufgewachsen in einer nordafrikanischen Kleinstadt, dann ehrgeiziger Rhetorikprofessor in Mailand, lange Anhänger der Lehre der Manichäer und Vater eines unehelichen Sohnes. In seinen «Confessiones» erzählt er, wie er im Jahr 386 in einem Mailänder Garten eine Kinderstimme «nimm und lies» rufen hörte, die Bibel aufschlug und sein Leben wendete. Neu daran war der Blick nach innen: Er untersuchte Erinnerung, Zeit und Gewissen so genau, wie andere Länder vermessen. Aus eigener Erfahrung wusste er: Sicherheit gibt nicht das Amt und nicht die Stadtmauer, sondern das, was einen von innen hält. Er starb 430 in Hippo, während die Vandalen die Stadt belagerten. Das äussere Reich zerfiel also bis zu seinem letzten Tag. Seine Ausrichtung nach innen aber wurde zum Erbstück Europas, bis hin zur heutigen Überzeugung, dass jeder Mensch ein Gewissen hat, dem er folgen darf.",
      quellen: [
        { label: "Augustinus von Hippo (Wikipedia)", url: w("Augustinus_von_Hippo") },
        { label: "Confessiones (Wikipedia)", url: w("Confessiones") },
      ],
    },
  },
  {
    epoche: "Renaissance & Aufbruch",
    span: "~1400–1600",
    lead: "Neue Welten, neue Medien, neues Geld: Der Mensch rückt sich selbst ins Zentrum und verliert zugleich seine Mitte im Kosmos. Die Wiederentdeckung der Antike, die Eroberung Amerikas und der Buchdruck lassen das Selbstbewusstsein wachsen: Der Mensch traut sich zu, die Welt zu vermessen und neu zu gestalten. Gleichzeitig zeigt Kopernikus, dass die Erde nicht der Mittelpunkt ist. Grösse und Kränkung liegen dicht beieinander.",
    leadMehr:
      "«Renaissance» heisst «Wiedergeburt». Gemeint war die Rückbesinnung auf Kunst und Wissen der Antike, ausgehend von den reichen Städten Italiens (Florenz, Venedig) ab dem 14. Jahrhundert. Die Renaissance ist untrennbar mit dem Humanismus verbunden: der Idee, dass Bildung den Menschen formt. Zugleich ist es die Zeit der Kolonialgewalt, der Hexenverfolgung und der Glaubenskriege. Der «Aufbruch» hatte also eine sehr dunkle Rückseite. Kunst, Wissenschaft und Kapitalismus nehmen hier gemeinsam Fahrt auf.",
    bilder: [
      {
        src: "/art/bruegel-babel.jpg",
        alt: "Pieter Bruegel, «Der Turmbau zu Babel»",
        caption: "Der Turmbau zu Babel, menschlicher Ehrgeiz, der ins Wanken gerät",
        credit: "Pieter Bruegel d. Ä., «Der Turmbau zu Babel», 1563 · gemeinfrei",
        hintergrund:
          "Pieter Bruegel der Ältere war einer der bedeutendsten niederländischen Maler des 16. Jahrhunderts und schuf dieses Bild 1563, zur Zeit der niederländischen Renaissance. Er malte die biblische Geschichte vom Turmbau als Panorama seiner eigenen Gegenwart, denn Baustelle, Hafen und Stadt sind flämisch und nicht babylonisch gestaltet. Der gewaltige Turm erinnert mit seinen Rundbögen an das römische Kolosseum und steht bereits sichtbar schief. Vorne links besucht eine königliche Gruppe die Baustelle, vor der die Steinmetze niederknien. Ihr Anführer wird meist als der biblische König Nimrod gedeutet. Das Original hängt heute im Kunsthistorischen Museum in Wien.",
        contextNote:
          "Der Turmbau zu Babel ist das Bild der Renaissance-Verunsicherung. Eine Epoche, die mit Buchdruck, Seefahrt und Kapital alles zu können scheint und gleichzeitig ahnt, dass der Ehrgeiz das Fundament überfordern könnte. Die biblische Strafe für den Turm war die Sprachverwirrung. Bruegels Zeit erlebte ihre eigene, die Glaubensspaltung, die Europa in Lager teilte.",
        tour: [
          {
            x: 50,
            y: 45,
            zoom: 1,
            title: "Bruegel, 1563",
            text: "Der Turm füllt das Bild wie ein Gebirge, unten fertig und bewohnt, oben rohes Gestein, eine Baustelle, die in die Wolken wächst. Bruegel malt die biblische Geschichte als Panorama seiner eigenen Zeit, mit Hunderten winziger Arbeiter.",
          },
          {
            x: 57,
            y: 14,
            zoom: 2.4,
            title: "Die Spitze in den Wolken",
            text: "Die obersten Stockwerke stossen buchstäblich in die Wolke und schon zeigt sich die Schieflage. Die Ebenen stehen schräg, das rote Mauerwerk bleibt roh. Der Ehrgeiz wächst schneller, als das Fundament trägt. Das ist ein Bild für Technik-Hybris.",
          },
          {
            x: 15,
            y: 80,
            zoom: 2.4,
            title: "Der Bauherr und die Steinmetze",
            text: "Vorne links besucht ein Herrscher die Baustelle und die Steinmetze fallen vor ihm auf die Knie. Die Tradition nennt ihn Nimrod, die Bibel selbst gibt dem Bauherrn keinen Namen. Macht, Geld und Technik gehören zusammen: Ohne Herrscher und Kapital kein Turm. Bruegels Zeitgenossen konnten darin die Grossbaustellen und Handelsherren der eigenen Städte wiedererkennen.",
          },
          {
            x: 88,
            y: 62,
            zoom: 2.2,
            title: "Der Hafen",
            text: "Rechts liegen Schiffe und Flösse am Kai. Der Nachschub kommt übers Wasser. Bruegel malt den Turm nicht in Babylon, sondern an einem flämischen Hafen, die Handelswelt seiner Gegenwart, in der Antwerpen zur Weltstadt aufstieg.",
          },
        ],
      },
      {
        src: "/art/holbein-gesandte.jpg",
        alt: "Hans Holbein, «Die Gesandten»",
        caption: "Reichtum und Wissenschaft, dazu ein verzerrter Totenkopf als Riss im Bild",
        credit: "Hans Holbein d. J., «Die Gesandten», 1533 · gemeinfrei",
        hintergrund:
          "Hans Holbein der Jüngere (um 1497 bis 1543) war ein deutscher Maler der Renaissance, der lange am englischen Königshof wirkte. Er malte dieses Doppelporträt 1533 in London. Dargestellt sind zwei junge Männer auf der Höhe ihrer Macht, links der französische Gesandte Jean de Dinteville und rechts sein Freund Georges de Selve, Bischof von Lavaur. Zwischen ihnen steht ein Regal mit Instrumenten und Büchern, ein Inventar des neuen Wissens ihrer Zeit. Quer im Vordergrund liegt ein stark verzerrter Totenschädel, der erst aus einem schrägen Blickwinkel erkennbar wird und an die Vergänglichkeit mahnt. Heute hängt das Werk in der National Gallery in London.",
        contextNote:
          "Die «Gesandten» bündeln die Renaissance in einem Bild. Da sind das neue Wissen (Instrumente), der neue Reichtum (Pelz, Teppich) und die Verunsicherung als Riss im Bild, gerissene Saite, Luther-Gesangbuch, verzerrter Schädel. Fortschritt und doppelter Boden gehören in dieser Epoche zusammen.",
        tour: [
          {
            x: 50,
            y: 45,
            zoom: 1,
            title: "Holbein, 1533",
            text: "Zwei einflussreiche, gebildete Vertreter der französischen Elite, der Gesandte Jean de Dinteville (links) und sein Freund, Bischof Georges de Selve. Zwischen ihnen ein Regal voller Instrumente, wie eine kleine Ausstellung dessen, was ihre Epoche kann und weiss, Geräte für Himmel und Zeit, Bücher und Musik.",
          },
          {
            x: 55,
            y: 27,
            zoom: 2.4,
            title: "Das obere Regal: der Himmel",
            text: "Himmelsglobus, Sonnenuhren und Quadrant sind Instrumente zur Vermessung von Himmel und Zeit, das neue Wissen der Epoche. Wer Himmel und Stunde berechnen kann, kann navigieren und handeln, Wissenschaft und Welthandel gehören zusammen.",
          },
          {
            x: 55,
            y: 62,
            zoom: 2.4,
            title: "Das untere Regal: die Erde",
            text: "Erdglobus, Rechenbuch, Laute und Gesangbuch stehen für die irdischen Künste. Doch genau hier zeigt sich ein Riss. An der Laute ist eine Saite gerissen und das aufgeschlagene Gesangbuch zeigt Luther-Lieder, die zerbrochene Harmonie der Glaubensspaltung.",
          },
          {
            x: 48,
            y: 86,
            zoom: 2.2,
            title: "Der verzerrte Totenkopf",
            text: "Der graue Schrägbalken unten wird erst aus spitzem Winkel lesbar, ein Totenschädel, eine sogenannte Anamorphose. Mitten im Triumph von Reichtum und Wissen erinnert Holbein an die Vergänglichkeit. Das ist der doppelte Boden der ganzen Epoche.",
          },
        ],
      },
    ],
    technologie: {
      text: "Drei Techniken beschleunigen alles. Der Buchdruck mit beweglichen Lettern (Gutenberg, um 1450) macht Texte massenhaft und billig. Kompass und ozeantaugliche Schiffe öffnen die Seewege. Und die doppelte Buchführung (in Italien seit dem 14. Jahrhundert, systematisiert von Luca Pacioli 1494) verwandelt Handel in ein nachprüfbares Rechenwerk. Durchsetzen konnte sich der Buchdruck erst, als billiges Papier (über die islamische Welt aus China) und eine wachsende, lesehungrige Stadt- und Handelsschicht zusammenkamen. Die doppelte Buchführung entsprang dem Bedarf der italienischen Handelshäuser, Kredite und Gewinne zu verfolgen.",
      mehr: "In Gutenbergs Mainzer Werkstatt entstanden um 1454 rund 180 Bibeln auf einmal, eine Menge, für die ein einzelner Abschreiber länger als ein Menschenleben gebraucht hätte. Was das bedeutete, zeigte sich zwei Generationen später: Luthers Thesen von 1517 waren binnen Wochen im ganzen Reich verbreitet, die Obrigkeit kam mit dem Verbieten nicht mehr nach. In Venedig wiederum beschrieb der Franziskanermönch Luca Pacioli 1494 die Rechenkunst der Kaufleute, jedes Geschäft zweimal notiert, einmal im Soll und einmal im Haben. Handelshäuser wie die Fugger in Augsburg führten ihre Bücher nach dieser Art und wurden reicher als Fürsten, Jakob Fugger finanzierte 1519 sogar die Wahl Karls V. zum Kaiser. Wissen, Glaube und Geld bewegten sich plötzlich schneller, als Herrscher reagieren konnten. Diese Erfahrung, dass die Technik den Regeln davonläuft, ist heute wieder sehr gegenwärtig.",
      quellen: [
        { label: "Buchdruck (Wikipedia)", url: w("Buchdruck") },
        { label: "Doppelte Buchführung (Wikipedia)", url: w("Doppelte_Buchführung") },
      ],
    },
    verunsicherung: {
      text: "Getroffen werden mehrere Gruppen zugleich. Die Deutungshüter (Klerus und Handschriften-Kopisten) verlieren ihr Wissensmonopol. Die Bauern erheben sich im Deutschen Bauernkrieg (1525). Und die Völker Amerikas werden nach 1492 erobert und dezimiert. Zugleich nimmt Kopernikus (1543) der Erde die Mitte des Kosmos.",
      mehr: "Im Frühjahr 1525 beschlossen aufständische Bauern in Memmingen zwölf Artikel und beriefen sich darin auf das Evangelium, das nun jeder gedruckt lesen konnte: Wenn Christus alle Menschen erlöst habe, warum seien sie dann Leibeigene? Die Fürsten antworteten mit Heeren, Zehntausende Bauern starben, der Prediger Thomas Müntzer wurde nach der Schlacht bei Frankenhausen hingerichtet. Jenseits des Atlantiks war vier Jahre zuvor Tenochtitlan gefallen, eine Stadt, grösser als die meisten Städte Europas, und eingeschleppte Seuchen töteten dort mehr Menschen als alle Waffen. 1543 schliesslich soll der sterbende Kopernikus das erste gedruckte Exemplar seines Buches noch in Händen gehalten haben, des Buches, das die Erde zu einem Planeten unter Planeten machte. Aufstieg für die einen bedeutete Enteignung, Eroberung oder Kränkung für die anderen. Verunsicherung ist selten gerecht verteilt, damals so wenig wie heute.",
      quellen: [
        { label: "Deutscher Bauernkrieg (Wikipedia)", url: w("Deutscher_Bauernkrieg") },
        { label: "Die Gesandten, mit der Anamorphose (Wikipedia)", url: w("Die_Gesandten") },
      ],
    },
    philosophie: {
      text: "Pico della Mirandola (1463–1494) formuliert in seiner «Rede über die Würde des Menschen», der Mensch sei nicht auf eine feste Natur festgelegt, sondern forme sich selbst. Montaigne (1533–1592) setzt die skeptische Frage dagegen: «Que sais-je?» («Was weiss ich schon?»). Alltagssprachlich lebt beides fort in «jeder ist seines Glückes Schmied» und im Bekenntnis, etwas zu hinterfragen.",
      mehr: "Pico war dreiundzwanzig, als er 1486 die Gelehrten Europas nach Rom einlud, um mit ihnen über 900 Thesen zu streiten, und die «Rede über die Würde des Menschen» sollte die Eröffnung dieses Wettstreits werden. Der Papst verbot die Veranstaltung, ein Teil der Thesen galt als ketzerisch, doch der Text überlebte und wurde zum Manifest des neuen Selbstbewusstseins. Ein Menschenalter später zog sich Montaigne, Richter in Bordeaux, auf den Turm seines Schlosses zurück, während draussen Katholiken und Protestanten einander in Glaubenskriegen abschlachteten. Auf die Deckenbalken seiner Bibliothek liess er Sprüche antiker Skeptiker malen und erfand beim Schreiben nebenbei eine neue Gattung: den «Essai», wörtlich den Versuch, das Ausprobieren eines Gedankens. Grösse und Zweifel gehören seither zusammen, und wer heute angesichts der KI fragt, was der Mensch eigentlich ist, führt genau dieses Gespräch weiter.",
      quellen: [
        { label: "Oratio de hominis dignitate, Picos Rede (Wikipedia)", url: w("Oratio_de_hominis_dignitate") },
        { label: "Giovanni Pico della Mirandola (Wikipedia)", url: w("Giovanni_Pico_della_Mirandola") },
        { label: "Michel de Montaigne (Wikipedia)", url: w("Michel_de_Montaigne") },
      ],
    },
  },
  {
    epoche: "Aufklärung",
    span: "~1600–1800",
    lead: "Die Naturwissenschaft entziffert den Himmel und die Vernunft klopft bei jeder Autorität an: Warum eigentlich? Immer mehr Menschen wollen nichts mehr einfach glauben, sondern selbst prüfen, in Wissenschaft, Religion und Politik. Aus diesem Selbstdenken erwachsen die Ideen von Menschenrechten, Gewaltenteilung und Fortschritt, die bis heute unsere Demokratien tragen.",
    leadMehr:
      "Die Aufklärung ist eine Bewegung des 17. und 18. Jahrhunderts, getragen von Denkern wie Locke, Voltaire, Rousseau, Diderot und Kant. Ihr Vertrauen in Vernunft und Fortschritt veränderte Europa tiefgreifend und mündete politisch in die Amerikanische und die Französische Revolution. Doch schon Zeitgenossen sahen die Ambivalenz: Dieselbe Vernunft, die befreit, kann auch kühl berechnen und beherrschen. Das ist eine Spannung, die bis zu KI und Datenauswertung reicht.",
    bilder: [
      {
        src: "/art/orrery.jpg",
        alt: "Joseph Wright of Derby, Vortrag am Planetenmodell",
        caption: "Wissenschaft als Schauspiel, das Weltall im Modell erklärt",
        credit: "Joseph Wright of Derby, «A Philosopher Lecturing on the Orrery», um 1766 · gemeinfrei",
        hintergrund:
          "Joseph Wright of Derby (1734–1797) war ein englischer Maler der Aufklärung, der für seine dramatische Verwendung von Licht und Schatten bekannt wurde. Er malte diese Szene um 1766 im England der frühen Industrialisierung. Dargestellt ist ein Vortragender, der einer Gruppe von Zuhörern ein Orrery erklärt, ein mechanisches Tischmodell des Sonnensystems. Eine Lampe in der Mitte stellt die Sonne dar und beleuchtet die staunenden Gesichter ringsum. Wright gibt der Wissenschaft damit eine Feierlichkeit, wie man sie sonst nur aus religiösen Bildern kennt. Das Gemälde hängt heute im Museum von Derby in England.",
        contextNote:
          "Das Orrery zeigt die technisch-wissenschaftliche Seite des Umbruchs. In einem mechanischen Modell lässt sich der ganze Kosmos vorführen und erklären. Doch derselbe Fortschritt hatte eine erschütternde Kehrseite. Mit Kopernikus und dem Teleskop verlor die Erde (und mit ihr der Mensch) den angestammten Platz im Zentrum. Kant machte aus dem Verlust ein Programm. Wenn der Mensch nicht mehr Mittelpunkt eines gottgegebenen Kosmos ist, muss er den Mut haben, mit dem eigenen Verstand Orientierung zu schaffen.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Wright of Derby, um 1766",
            text: "Eine Gruppe von Menschen drängt sich im Dunkeln um ein Orrery, ein mechanisches Tischmodell des Sonnensystems mit kreisenden Planeten. Statt Heiliger oder Herrscher zeigt das Bild gewöhnliche Zuhörer beim wissenschaftlichen Vortrag, ein neues, bürgerliches Bildthema.",
          },
          {
            x: 50,
            y: 52,
            zoom: 2.2,
            title: "Eine Lampe als Sonne",
            text: "Im Zentrum des Modells steht eine Lampe, die die Sonne darstellt. Ihr warmes Licht fällt auf die andächtigen Gesichter ringsum. Die dramatische Lichtregie verleiht der wissenschaftlichen Vorführung eine beinahe religiöse Feierlichkeit, als rücke die Erkenntnis an die Stelle des Heiligen.",
          },
          {
            x: 36,
            y: 44,
            zoom: 2.2,
            title: "Staunende Kinder",
            text: "Zwei Kinder beugen sich nah ans Modell, die Gesichter hell erleuchtet und voller Staunen. Sie machen das eigentliche Thema sichtbar, das Lernen selbst als erhebendes Erlebnis, die Freude, eine erklärbare Welt zu entdecken.",
          },
        ],
      },
      {
        src: "/art/lissabon.jpg",
        alt: "Die Zerstörung von Lissabon 1755",
        caption: "Das Erdbeben von Lissabon erschüttert den Glauben an einen guten Weltplan",
        credit: "«Zerstörung von Lissabon», Kupferstich, 1755 · gemeinfrei",
        hintergrund:
          "Dieses Blatt ist kein Gemälde, sondern ein Kupferstich, der noch im Katastrophenjahr 1755 als Flugblatt entstand. Ein einzelner Urheber ist nicht überliefert, denn solche Stiche wurden rasch und in grosser Zahl gedruckt. Dargestellt ist das Erdbeben von Lissabon vom 1. November 1755 mit seinen drei Verheerungen, dem bebenden Boden, der brennenden Stadt und der Flutwelle im Hafen. Im Vordergrund kentern Schiffe in der heranrollenden Welle, im Hintergrund stehen Kirchen und Paläste in Flammen. Als eines der ersten europaweiten Medienereignisse verbreiteten solche Stiche Bild und Schrecken innert Wochen über den ganzen Kontinent.",
        contextNote:
          "Lissabon 1755 ist die Verunsicherung dieser Epoche schlechthin. An Allerheiligen zerstörten Erdbeben, Feuer und Flutwelle innerhalb von Stunden eine der reichsten Städte Europas. Viele starben beim Gottesdienst. Der Glaube an einen gütigen, vernünftigen Weltplan zerbrach. Ganz Europa stritt, wie ein guter Gott so etwas zulassen könne, am schärfsten Voltaire gegen Rousseau. Der junge Kant schrieb 1756 drei nüchterne Abhandlungen über die Ursachen von Erdbeben und suchte die Erklärung damit in der Natur statt im Ratschluss Gottes. Sein berühmter Aufruf, sich des eigenen Verstandes zu bedienen, kam erst 1784 und galt der ganzen Epoche, nicht diesem einen Beben. Beides weist in dieselbe Richtung, keine neue Beruhigung, sondern eine Zumutung.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Kupferstich, 1755",
            text: "Ein zeitgenössisches Flugblatt zeigt Lissabon im Moment der dreifachen Katastrophe. Die Erde bebt, die Stadt brennt, aus dem Hafen türmt sich die Flutwelle. Solche Stiche verbreiteten die Nachricht in Windeseile durch Europa.",
          },
          {
            x: 50,
            y: 28,
            zoom: 2.2,
            title: "Die brennende Stadt",
            text: "Im Hintergrund stehen Kirchen und Paläste in Flammen. Weil das Beben an einem hohen Feiertag geschah, waren die Kirchen voller Menschen. Gerade die Orte der Frömmigkeit wurden zu Todesfallen. Genau das machte die Katastrophe zur theologischen Zumutung.",
          },
          {
            x: 50,
            y: 66,
            zoom: 2.2,
            title: "Die Flutwelle im Hafen",
            text: "Im Vordergrund kentern Schiffe in der heranrollenden Welle. Wer dem Beben und dem Feuer entkam, den holte oft das Wasser. Das Bild bündelt die Erfahrung, dass keine menschliche Ordnung und kein Gebet vor der blinden Gewalt der Natur schützt.",
          },
        ],
      },
    ],
    technologie: {
      text: "Neue Messinstrumente ordnen die Welt. Teleskop und Mikroskop (ab ~1600) erweitern das Sichtbare nach aussen und innen. Die Pendeluhr (Huygens, 1657) macht die Zeit genau messbar. Newtons «Principia» (1687) erklären Himmel und Erde mit denselben Gesetzen. Die Welt erscheint als berechenbares Uhrwerk. Möglich wurden diese Instrumente durch das Schleifhandwerk der Linsen (in den Niederlanden), den Buchdruck zur raschen Verbreitung der Funde und handfeste Bedürfnisse wie die Navigation auf See. Newton selbst baute auf Kopernikus, Galilei und Kepler auf.",
      mehr: "Als Galilei im Winter 1610 sein Fernrohr auf Jupiter richtete, sah er vier Lichtpunkte, die den Planeten umkreisten: Monde, die in keinem alten Weltbild vorgesehen waren. In Delft entdeckte der Tuchhändler Antoni van Leeuwenhoek mit selbstgeschliffenen Linsen in einem Wassertropfen wimmelnde «Tierchen», die erste Ahnung von der unsichtbaren Welt der Mikroben. Newtons Rechnungen bestanden schliesslich die härteste aller Proben: Sein Freund Edmond Halley sagte mit ihnen voraus, der Komet von 1682 werde um 1758 wiederkehren, und der Himmelskörper erschien pünktlich, sechzehn Jahre nach Halleys Tod. Ein Komet war damit kein Schreckenszeichen mehr, sondern ein Termin im Kalender. Wo der Himmel berechenbar wird, verliert das Schicksal seine Zuständigkeit und dieses Versprechen der Berechenbarkeit kehrt heute in den Modellen und Prognosen der KI wieder.",
      quellen: [
        { label: "Philosophiae Naturalis Principia Mathematica (Wikipedia)", url: w("Philosophiae_Naturalis_Principia_Mathematica") },
        { label: "Encyclopédie (Wikipedia)", url: w("Encyclopédie") },
      ],
    },
    verunsicherung: {
      text: "Die Autoritäten wanken: Kirche und Adel verlieren ihr Monopol auf Wahrheit und Ordnung. Besonders trifft es die fromme Bevölkerung, als am 1. November 1755 ein Erdbeben mit Feuer und Flutwelle Lissabon zerstört, mitten im Gottesdienst, am Allerheiligentag. Wie passt solches Leid zu einem gütigen Gott?",
      mehr: "Lissabon zählte damals zu den grössten und reichsten Städten Europas, genährt vom Gold Brasiliens, und binnen Stunden lagen Zehntausende unter den Trümmern. Der Minister Pombal, selbst knapp davongekommen, soll die Losung ausgegeben haben, man müsse jetzt die Toten begraben und für die Lebenden sorgen, und er liess die Stadt nach neuen, erdbebensicheren Plänen wieder aufbauen. Zugleich stritten die berühmtesten Köpfe des Kontinents öffentlich über den Sinn des Unglücks: Voltaire klagte in einem Gedicht den frommen Optimismus an, Rousseau hielt ihm entgegen, nicht Gott habe die engen, hohen Häuser in die Stadt gestellt, sondern der Mensch. Aus der Frage nach der Schuld des Himmels wurde so die Frage nach der Verantwortung der Menschen, nach Bauweise, Stadtplanung und Vorsorge. Es ist der Moment, in dem die Katastrophe aufhört, blosse Strafe zu sein, und anfängt, eine Aufgabe zu werden.",
      quellen: [
        { label: "Erdbeben von Lissabon 1755 (Wikipedia)", url: w("Erdbeben_von_Lissabon_1755") },
        /* Nicht «Candide» — das ist eine Begriffsklärungsseite (Roman, Musical,
           Oper). Gemeint ist der Roman. */
        { label: "Candide oder der Optimismus (Wikipedia)", url: w("Candide_oder_der_Optimismus") },
      ],
    },
    philosophie: {
      text: "Kant (1724–1804) fasst die Aufklärung in einem Satz: «Habe Mut, dich deines eigenen Verstandes zu bedienen.» Aufklärung sei der «Ausgang des Menschen aus seiner selbstverschuldeten Unmündigkeit». Verlass dich nicht auf Autoritäten, urteile selbst und trage die Verantwortung. Alltagssprachlich: «das musst du selbst entscheiden», «sei mündig».",
      mehr: "Kant verbrachte fast sein ganzes Leben in Königsberg und der Anekdote nach stellten die Nachbarn ihre Uhren nach seinem täglichen Spaziergang: Ausgerechnet dieser unauffälligste aller Professoren schrieb die Sätze, die Europas Autoritäten herausforderten. Sein berühmter Aufsatz von 1784 war eine Antwort: Ein Berliner Geistlicher hatte in einer Zeitschrift gefragt, was diese Aufklärung eigentlich sei. So lief das damals, denn gedacht wurde öffentlich, in Zeitschriften und in Lesegesellschaften, wo man sich zum Vorlesen und Diskutieren traf. Unmündigkeit nannte Kant «selbstverschuldet», wenn einer nicht zu wenig Verstand hat, sondern zu wenig Mut, ihn zu benutzen. Den Gegenwind bekam er selbst zu spüren: 1794 untersagte ihm der preussische König weitere Schriften zur Religion und Kant fügte sich, solange dieser König lebte, danach schrieb er weiter. Mündigkeit heisst seither nicht, alles besser zu wissen, sondern für das eigene Urteil einzustehen, eine Zumutung, die im Zeitalter der Suchmaschinen und Sprachmodelle nichts von ihrer Schärfe verloren hat.",
      quellen: [
        { label: "Beantwortung der Frage: Was ist Aufklärung? (Wikipedia)", url: w("Beantwortung_der_Frage:_Was_ist_Aufklärung%3F") },
        { label: "Immanuel Kant (Wikipedia)", url: w("Immanuel_Kant") },
      ],
    },
  },
  {
    epoche: "Industriemoderne",
    span: "~1800–1914",
    lead: "Die Dampfmaschine pflügt die Gesellschaft um: Millionen ziehen in die Fabrikstädte, Fortschritt und Elend wachsen zusammen. Innerhalb weniger Generationen verändert sich das Leben radikaler als in tausend Jahren zuvor. Arbeit, Wohnen, Zeit und Familie werden neu geordnet. Der Wohlstand wächst und mit ihm eine neue Klasse von Lohnarbeitern, die kaum daran teilhat.",
    leadMehr:
      "Die Industrialisierung begann um 1780 in England (Textil, Kohle, Eisen) und erfasste im 19. Jahrhundert Kontinentaleuropa und die USA. Sie brachte Eisenbahn, Grossstadt und Weltmarkt, dazu die «soziale Frage»: Wie geht man mit Massenarmut, Kinderarbeit und Ausbeutung um? Aus dieser Zeit stammen die Gewerkschaften, die ersten Sozialgesetze und die grossen politischen Strömungen (Liberalismus, Sozialismus, Konservatismus), die das 20. Jahrhundert prägten.",
    bilder: [
      {
        src: "/art/eisenwalzwerk.jpg",
        alt: "Adolph Menzel, «Das Eisenwalzwerk»",
        caption: "Die neue Arbeitswelt der Fabrik mit Hitze, Lärm und Schichtbetrieb",
        credit: "Adolph Menzel, «Das Eisenwalzwerk», 1872–75 · gemeinfrei",
        hintergrund:
          "Adolph Menzel (1815–1905) war ein deutscher Maler des Realismus, der genaue Beobachtung mit gesellschaftlichem Blick verband. Für dieses Werk studierte er 1872 wochenlang eine echte Fabrik in Königshütte in Oberschlesien und füllte Skizzenbücher mit Details. Das Bild entstand zwischen 1872 und 1875 und zeigt das Innere einer Eisenfabrik mit über vierzig Arbeitern. Im Zentrum wird ein glühender Eisenblock unter die Walzen geschoben, während rechts eine Schicht hastig isst und links Männer sich waschen. Es gilt als erstes bedeutendes Industriegemälde der deutschen Kunst und hängt heute in der Alten Nationalgalerie in Berlin.",
        contextNote:
          "Menzels Fabrik zeigt beide Seiten des Umbruchs in einem Bild. Auf der einen Seite steht die technische Wucht der Dampfmaschine, die glühendes Eisen und Menschenkraft zu einem einzigen Getriebe verbindet, auf der anderen die soziale Verunsicherung einer Arbeit, die im Schichtbetrieb niemals stillsteht. Genau diesen Umbruch versuchte Marx zu begreifen. Die Verhältnisse, in denen diese Menschen arbeiten, sind kein Naturgesetz, sondern gemacht und darum veränderbar.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Das erste grosse Fabrikbild",
            text: "Adolph Menzel malt 1872–1875 nach genauen Studien das Innere einer echten Fabrik. Das war neu. Als eines der ersten grossen Gemälde überhaupt nimmt es die Industriearbeit ernst. Nicht Götter oder Herrscher, sondern schwitzende Arbeiter zwischen Maschinen füllen die riesige Leinwand.",
          },
          {
            x: 55,
            y: 56,
            zoom: 2.4,
            title: "Das glühende Eisen",
            text: "In der Bildmitte wird ein glühender Eisenblock unter die Walzen geschoben. Sein oranges Leuchten ist die einzige «Sonne» dieser dunklen Halle. Nicht der Mensch, sondern Material und Maschine geben hier Takt, Licht und Richtung vor.",
          },
          {
            x: 32,
            y: 54,
            zoom: 2.4,
            title: "Die Arbeiter an den Zangen",
            text: "Mit langen Zangen und vollem Körpereinsatz dirigiert eine Gruppe von Männern das glühende Eisen. Menzel zeigt keine Helden und keine Opfer, sondern hochkonzentrierte Präzisionsarbeit unter Druck, Menschen, die Teil des Maschinentakts geworden sind.",
          },
          {
            x: 82,
            y: 71,
            zoom: 2.6,
            title: "Essen hinter der Blechwand",
            text: "Rechts isst eine Arbeiterschicht hastig hinter einer notdürftigen Blechwand, mitten in der lärmenden Halle. Das Walzwerk kennt keine Ruhe: Während die einen essen, arbeiten die anderen weiter. Die neue, gnadenlose Zeitordnung der Fabrik wird sichtbar.",
          },
        ],
      },
      {
        src: "/art/london.jpg",
        alt: "Gustave Doré, Londoner Elendsquartiere an der Bahn",
        caption: "Die Kehrseite, Elendsquartiere im Schatten der Viadukte",
        credit: "Gustave Doré, «Over London – by Rail», 1872 · gemeinfrei",
        hintergrund:
          "Gustave Doré (1832–1883) war ein französischer Illustrator und Grafiker, der für seine kontrastreichen Bilder aus Licht und Schatten berühmt ist. Dieses Blatt ist kein Gemälde, sondern ein Holzstich aus dem Bildband «London: A Pilgrimage» von 1872. Für das Buch durchstreifte Doré vier Jahre lang die Metropole, von den Docks bis zu den Salons. Der Stich blickt über die dicht gedrängten Hinterhöfe der Arbeiterviertel, die vom Bogen eines Eisenbahnviadukts gerahmt werden. Oben rauscht ein Zug vorbei, während unten die engen, russgeschwärzten Häuser der armen Familien stehen. So hielt Doré das Elend und die Wucht des viktorianischen London eindringlicher fest als jede Statistik.",
        contextNote:
          "Dorés Blick über die Londoner Hinterhöfe zeigt die Verunsicherung der Industriemoderne von unten, entwurzelte Massen, zusammengepfercht im Schatten der Eisenbahn. Die Technik trieb den Wandel mit ungeheurer Wucht voran, doch der Fortschritt fuhr im Wortsinn über die Köpfe der Ärmsten hinweg. Marx lieferte die Deutung. Dieses Elend ist kein Naturzustand, sondern Ergebnis gesellschaftlicher Verhältnisse und damit gestaltbar.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Doré, 1872",
            text: "Der Blick geht über die dicht gedrängten Hinterhöfe des industriellen London, gerahmt vom Bogen eines Eisenbahnviadukts. Doré hielt das Elend und die Wucht der grössten Stadt der Welt fest, eindringlicher als jede Statistik.",
          },
          {
            x: 38,
            y: 52,
            zoom: 2.2,
            title: "Enge Hinterhöfe",
            text: "Reihe an Reihe stehen dicht gedrängte Arbeiterhäuser, dazwischen winzige Höfe mit Wäscheleinen. So sah die Wohnwirklichkeit der Arbeiterfamilien aus: eng, russgeschwärzt, ohne Privatheit. Der Stich lässt die Enge fast körperlich spüren.",
          },
          {
            x: 72,
            y: 22,
            zoom: 2.2,
            title: "Der Zug darüber",
            text: "Oben rauscht auf dem Viadukt eine Eisenbahn vorbei. Das Bild verdichtet daraus ein Sinnbild. Der Fortschritt fährt buchstäblich über die Köpfe der Ärmsten hinweg, nah genug, um ihren Alltag zu verdunkeln, und doch für sie unerreichbar.",
          },
        ],
      },
    ],
    technologie: {
      text: "Die verbesserte Dampfmaschine (James Watt, 1769) setzt Kraft frei, die nicht von Muskel, Wind oder Wasser stammt. Sie treibt Fabriken, Eisenbahnen und Dampfschiffe. Der elektrische Telegraf, 1837 erfunden und ab 1844 auf langen Linien in Betrieb, trennt die Nachricht vom Boten. Ab 1882 kommt der Strom aus zentralen Kraftwerken, elektrisches Licht dehnt den Arbeitstag in die Nacht. Die Fabrikuhr taktet die Arbeit in Schichten. Durchgesetzt hat sich die Dampfmaschine, weil sie ein konkretes Problem löste (das Abpumpen von Wasser aus Kohlebergwerken) und weil in Grossbritannien Kohle, Eisen und Kapital aus dem Kolonialhandel reichlich vorhanden waren. Sie verbesserte die ältere Newcomen-Maschine.",
      mehr: "Bei der Eröffnung der Eisenbahn zwischen Liverpool und Manchester 1830 geriet der Parlamentsabgeordnete William Huskisson vor eine heranfahrende Lokomotive und starb noch am selben Abend: Das neue Tempo forderte sein Opfer schon am ersten Tag. Die Faszination war trotzdem gewaltig, denn erstmals reiste man stundenlang schneller, als ein Pferd es durchhält. Damals hatte noch jede Stadt ihre eigene Sonnenzeit, in Bremen gingen die Uhren gut eine Viertelstunde hinter Berlin nach und erst der Fahrplan erzwang die gemeinsame Stunde, in Deutschland gesetzlich ab 1893. Der Telegraf trennte unterdessen die Nachricht vom Boten: 1858 tauschten die britische Königin und der amerikanische Präsident Grussbotschaften durch ein Kabel am Grund des Atlantiks. Raum und Zeit, bis dahin Grössen der Natur, wurden zu Grössen der Technik. Wer heute über das Tempo der KI staunt oder erschrickt, macht dieselbe Erfahrung wie die Menschen der Industrialisierung.",
      quellen: [
        { label: "Industrielle Revolution (Wikipedia)", url: w("Industrielle_Revolution") },
        { label: "Dampfmaschine (Wikipedia)", url: w("Dampfmaschine") },
      ],
    },
    verunsicherung: {
      text: "Besonders getroffen werden Handwerker und Weber, deren Können die Maschine entwertet, und die Landbevölkerung, die in Elendsquartieren der Städte landet. Kinder arbeiten in Fabriken und Bergwerken. In England zerschlagen Textilarbeiter ab 1811 in einer Protestbewegung die Maschinen, die sie arbeitslos machen (die «Ludditen»). 1848 entlädt sich die Spannung in einer Revolutionswelle quer durch Europa.",
      mehr: "Die nächtlichen Maschinenstürmer beriefen sich auf einen «General Ludd», den es nie gab, eine erfundene Führerfigur, die den Behörden das Zugreifen erschwerte. Das Parlament in London stellte das Zerstören von Maschinen 1812 unter die Todesstrafe und zeitweise standen in den englischen Fabrikbezirken 12'000 Soldaten gegen die eigenen Leute im Einsatz, mehr als Wellington 1808 gegen Napoleon nach Portugal geführt hatte. Dabei waren es keine Feinde der Technik, die da zuschlugen, sondern Familienväter, deren Können über Nacht wertlos geworden war. Wählen durften sie nicht, Zusammenschlüsse von Arbeitern waren verboten, also sprachen die Hämmer. Erst Jahrzehnte später eröffneten Gewerkschaften, Streikrecht und Sozialgesetze andere Wege, den Wandel zu verhandeln. Die Frage der Maschinenstürmer aber ist geblieben: Wer fängt jene auf, deren Fähigkeiten eine neue Technik entwertet?",
      quellen: [
        { label: "Maschinenstürmer / Ludditen (Wikipedia)", url: w("Maschinenstürmer") },
        { label: "Weberaufstand 1844 (Wikipedia)", url: w("Weberaufstand") },
      ],
    },
    philosophie: {
      text: "Karl Marx (1818–1883) deutet den Umbruch, während er geschieht: Die gesellschaftlichen Verhältnisse seien nicht Natur oder Schicksal, sondern von Menschen gemacht und damit veränderbar. Wirtschaft und Klassen bestimmten das Bewusstsein mit. Alltagssprachlich lebt das fort in «das ist doch menschengemacht» und im Ruf nach «gerechten Verhältnissen».",
      mehr: "Marx schrieb sein Hauptwerk nicht als Professor, sondern als Staatenloser im Londoner Exil, nachdem ihn Preussen, Frankreich und Belgien ausgewiesen hatten. Tag für Tag sass er im Lesesaal des Britischen Museums und arbeitete sich durch Fabrikberichte und Statistiken, während zu Hause das Geld fehlte und mehrere seiner Kinder früh starben. Ausgerechnet Friedrich Engels, Sohn eines Fabrikanten und selbst an einer Baumwollspinnerei in Manchester beteiligt, hielt ihn mit Geld über Wasser und lieferte den Blick in die Fabrikhallen. Das «Manifest der Kommunistischen Partei» erschien im Februar 1848, fast zeitgleich mit dem Ausbruch der Revolutionen in halb Europa, was der kleinen Schrift im Rückblick prophetische Wirkung gab. Man kann Marx' Antworten teilen oder ablehnen, seine Art zu fragen aber, wem eine Technik nützt und wem sie schadet, ist geblieben. Jede heutige Debatte darüber, wem die KI gehört und wer von ihr profitiert, fragt im Grunde weiter so.",
      quellen: [
        { label: "Karl Marx (Wikipedia)", url: w("Karl_Marx") },
        { label: "Soziale Frage (Wikipedia)", url: w("Soziale_Frage") },
      ],
    },
  },
  {
    epoche: "Zeitalter der Katastrophen",
    span: "1914–1970",
    lead: "Zwei Weltkriege, Völkermord und die Atombombe zertrümmern den Fortschrittsglauben. Der Mensch erlebt sich als fähig zur totalen Zerstörung. Ausgerechnet die technisch fortschrittlichsten Nationen begehen die grössten Verbrechen der Geschichte. Die Gewissheit, dass Wissenschaft und Bildung von selbst zum Guten führen, zerbricht.",
    leadMehr:
      "Der Historiker Eric Hobsbawm nannte die Jahre 1914–1991 das «kurze 20. Jahrhundert» und «Zeitalter der Extreme». In wenigen Jahrzehnten drängen sich Erster Weltkrieg, Weltwirtschaftskrise, Faschismus und Stalinismus, Zweiter Weltkrieg, Schoah und Hiroshima. Danach folgt der Kalte Krieg mit der ständigen Drohung atomarer Vernichtung. Aus dem Erschrecken über diese Abgründe entstehen die Vereinten Nationen, die Allgemeine Erklärung der Menschenrechte (1948) und der Gedanke, dass es Grenzen geben muss, die keine Macht überschreiten darf.",
    bilder: [
      {
        src: "/art/kirchner-soldat.jpg",
        alt: "Ernst Ludwig Kirchner, «Selbstbildnis als Soldat»",
        caption: "Der Künstler als Soldat, mit abgeschnittener Hand, seelisch versehrt",
        credit: "Ernst Ludwig Kirchner, «Selbstbildnis als Soldat», 1915 · gemeinfrei",
        hintergrund:
          "Ernst Ludwig Kirchner (1880–1938) war ein führender Vertreter des deutschen Expressionismus und Mitgründer der Künstlergruppe «Brücke». Der Expressionismus malt nicht, wie die Welt aussieht, sondern wie sie sich anfühlt, mit grellen Farben und kantigen Formen. Kirchner meldete sich 1914 freiwillig zum Kriegsdienst, trat 1915 als Fahrer bei der Artillerie an und zerbrach innert Monaten am Militär. Noch im selben Jahr malte er sich in Uniform mit abgeschnittener rechter Hand, obwohl die Hand in Wirklichkeit unversehrt war, denn das Bild zeigt eine innere und keine körperliche Wunde. Der Stumpf wird meist als Angst gedeutet, der Krieg könnte ihm die Kunst nehmen, und das Aktmodell hinter ihm als die Welt des Ateliers, der er den Rücken zukehrt. Die Nationalsozialisten diffamierten sein Werk 1937 als «entartet» und 1938 nahm er sich das Leben.",
        contextNote:
          "Kirchners Selbstbildnis zeigt die Verunsicherung des Katastrophenzeitalters von innen. Der industrialisierte Krieg beschädigt Menschen auch dort, wo keine Granate sie trifft. Auf diesen Verlust aller Geländer antwortet später der Existenzialismus, mit der Zumutung, trotzdem zu wählen und zu verantworten.",
        tour: [
          {
            x: 32,
            y: 36,
            zoom: 1,
            title: "Kirchner, 1915",
            text: "Der Maler zeigt sich in der Uniform seines Artillerie-Regiments, Zigarette im Mund, im Atelier. Die Farben schreien, die Formen splittern. Der Expressionismus malt nicht, wie es aussieht, sondern wie es sich anfühlt.",
          },
          {
            // Der Stumpf liegt unten in der Bildmitte, nicht rechts beim Akt;
            // am Bild (778×884) ausgemessen: Mitte des Stumpfs bei 47/82.
            x: 47,
            y: 82,
            zoom: 2.2,
            title: "Der Armstumpf",
            text: "Die rechte Hand ist abgeschnitten, der Stumpf ragt ins Bild. In Wirklichkeit war Kirchners Hand unversehrt, der Verlust ist innerlich. Der Krieg, so das Bild, amputiert das Schöpferische am Menschen.",
          },
          {
            x: 33,
            y: 27,
            zoom: 2.2,
            title: "Das ausgehöhlte Gesicht",
            text: "Fahles Gelb, leere Augen ohne Pupillen. Kirchner malt sich als Ausgebrannten. Er hatte sich 1914 freiwillig gemeldet, trat 1915 den Dienst an und zerbrach binnen Monaten am Drill. Das Porträt entstand, als er vom Dienst beurlaubt war.",
          },
          {
            x: 60,
            y: 35,
            zoom: 1.9,
            title: "Der Akt im Rücken",
            text: "Hinter dem Soldaten steht ein Aktmodell, das an die Welt des Ateliers, der Kunst, des früheren Lebens erinnert. Sie ist noch da, aber der Maler hat ihr den Rücken zugekehrt, als wäre er zwischen Kunst und Krieg nicht mehr Herr über sein Leben.",
          },
        ],
      },
      {
        src: "/art/nussbaum-judenpass.jpg",
        alt: "Felix Nussbaum, «Selbstbildnis mit Judenpass»",
        caption: "Nussbaum zeigt seinen Judenpass, kurz darauf in Auschwitz ermordet",
        credit: "Felix Nussbaum, «Selbstbildnis mit Judenpass», um 1943 · gemeinfrei",
        hintergrund:
          "Felix Nussbaum (1904–1944) war ein jüdischer Maler aus Osnabrück, dessen Werk der Neuen Sachlichkeit zugerechnet wird. Nach Flucht und Internierung versteckte er sich ab 1940 in Brüssel, zuletzt in einer Mansarde, und dort entstand um 1943 dieses Bild. Er malt sich mit hochgeschlagenem Kragen, dem gelben Judenstern und dem Ausweis mit dem roten Stempel «JUIF-JOOD», also Jude. Im Juni 1944 wurde Nussbaum denunziert und verhaftet, nach Auschwitz deportiert und dort ermordet, während seine Bilder im Versteck überdauerten. Viele davon sind heute im Felix-Nussbaum-Haus in Osnabrück zu sehen, der weltweit grössten Sammlung seiner Werke.",
        contextNote:
          "Das Selbstbildnis mit Judenpass ist das Dokument einer Verunsicherung, die keinen Vergleich hat. Es führt vor, wie einem Menschen per Stempel das Menschsein aberkannt wird. Hannah Arendts spätere Mahnung, selbst zu urteilen statt mitzulaufen, antwortet genau auf diese Erfahrung. Verwaltung und Gehorsam können zum Werkzeug des Verbrechens werden.",
        tour: [
          {
            x: 50,
            y: 55,
            zoom: 1,
            title: "Nussbaum, um 1943",
            text: "Ein Mann im Versteck. Mauerecke, kahler Baum, tiefer Himmel. Felix Nussbaum malt sich in Brüssel, wo er sich vor der Deportation verbirgt, auf engstem Raum, aber als Maler, der Zeugnis ablegt.",
          },
          {
            x: 63,
            y: 76,
            zoom: 2.4,
            title: "Der Ausweis",
            text: "Die Hand hält den belgischen Fremdenpass mit dem roten Stempel «JUIF-JOOD» (Jude). Name: Nussbaum, Felix. Ein amtliches Dokument, das einen Menschen zur Zielscheibe erklärt, der Verwaltungsakt der Verfolgung, ins Bild gehoben.",
          },
          {
            x: 33,
            y: 82,
            zoom: 2.4,
            title: "Der gelbe Stern",
            text: "Am Mantelkragen der Judenstern, den die Besatzer zu tragen zwangen. Nussbaum schlägt den Kragen hoch, halb verbergend, halb zeigend. Das ist die Zwangslage der Verfolgten, gesehen werden heisst gefasst werden.",
          },
          {
            x: 68,
            y: 27,
            zoom: 2,
            title: "Der blühende Baum",
            text: "Über der Mauer ein gekappter Baum, an dem ein Zweig blüht. Mitten im Grau ein winziges Zeichen von Leben, oder von einer Welt, die draussen einfach weitergeht. Im Sommer 1944 wurde Nussbaum deportiert und in Auschwitz ermordet.",
          },
        ],
      },
    ],
    technologie: {
      text: "Technik automatisiert das Töten. Im Ersten Weltkrieg schaffen Maschinengewehr, Artillerie und Giftgas die anonyme Materialschlacht mit Millionen Toten. Der Rundfunk (ab den 1920ern) wird zum Massenmedium und zum Propaganda-Werkzeug der Diktaturen. 1945 zeigt die Atombombe, dass Menschen die Welt vernichten können. Möglich wurde diese Zerstörungskraft durch die industrielle Massenfertigung und die organisierte Wissenschaft: Der Staat der «totalen Kriege» lenkte Forschung, Fabriken und Rohstoffe auf ein einziges Ziel. Die Atombombe entstand im gigantischen «Manhattan-Projekt».",
      mehr: "Kaum eine Figur verkörpert das Doppelgesicht dieser Epoche so wie der Chemiker Fritz Haber: Seine Ammoniaksynthese machte künstlichen Dünger möglich und hilft bis heute, Milliarden zu ernähren. Derselbe Mann überwachte 1915 bei Ypern persönlich den ersten grossen Giftgasangriff der Geschichte. Seine Frau Clara Immerwahr, selbst promovierte Chemikerin, nahm sich zehn Tage danach das Leben. Dreissig Jahre später, am 16. Juli 1945, erhellte in der Wüste von New Mexico der erste Atomtest den Nachthimmel und Robert Oppenheimer, der wissenschaftliche Leiter, erinnerte sich später an einen Vers aus einer indischen Schrift über den «Zerstörer der Welten». Zwischen diesen beiden Daten liegt die bittere Einsicht, dass Wissen nicht danach fragt, wozu man es braucht. Seither gehört zu jeder mächtigen Technik die Frage, die damals zu spät kam: nicht nur, ob man etwas bauen kann, sondern ob man es bauen soll.",
      quellen: [
        { label: "Materialschlacht (Wikipedia)", url: w("Materialschlacht") },
        { label: "Kernwaffe / Atombombe (Wikipedia)", url: w("Kernwaffe") },
      ],
    },
    verunsicherung: {
      text: "Betroffen sind zuerst die Soldaten der Materialschlachten und die von den Nationalsozialisten Verfolgten und Ermordeten. Das geschah im Völkermord an den europäischen Juden (Schoah) und weiteren Gruppen. Mit der Atombombe wird die Bedrohung schliesslich universell: Erstmals kann die Menschheit sich selbst auslöschen.",
      mehr: "Vor Verdun standen sich 1916 zwei Armeen fast ein Jahr lang gegenüber, Hunderttausende starben um wenige Kilometer Boden und viele Überlebende brachten ein Leiden mit nach Hause, für das die Medizin erst Worte suchen musste: das unkontrollierbare Zittern der sogenannten «Kriegszitterer». Eine Generation später organisierten Ministerien, Ämter und Bahnverwaltungen den Massenmord an den europäischen Juden mit Fahrplänen und Formularen. Das Verbrechen wurde bürokratisch erfasst und erhielt Aktenzeichen. Am 6. August 1945 zerstörte eine einzige Bombe Hiroshima und bis zum Jahresende zählte man in dieser einen Stadt gegen 140'000 Tote. Danach übten Schulkinder in Ost und West, sich bei Atomalarm unter die Pulte zu ducken, die Angst vor dem Ende war Teil des Alltags geworden. Wer nach 1945 vom Fortschritt sprach, sprach mit Vorbehalt. Diese geerbte Skepsis meldet sich bis heute, sobald eine neue, mächtige Technik auftritt.",
      quellen: [
        { label: "Holocaust (Wikipedia)", url: w("Holocaust") },
        { label: "Ernst Ludwig Kirchner (Wikipedia)", url: w("Ernst_Ludwig_Kirchner") },
      ],
    },
    philosophie: {
      text: "Der Existenzialismus antwortet auf den Zusammenbruch aller Geländer. Jean-Paul Sartre (1905–1980): Der Mensch sei «zur Freiheit verurteilt». Es gibt keine vorgegebene Natur und keine letzte Autorität mehr, also trägt er die volle Verantwortung für das, was er aus sich macht. Alltagssprachlich: «du hast immer eine Wahl und musst dazu stehen».",
      mehr: "Der Existenzialismus hat einen Geburtsort: die Cafés von Paris, wo Sartre und Simone de Beauvoir während der Besatzungsjahre am Marmortisch des «Café de Flore» schrieben, auch weil es dort wärmer war als in ihren Zimmern. Sartre erzählte später oft von einem Studenten, der ihn im Krieg um Rat fragte: zur Widerstandsbewegung nach England gehen oder bei der Mutter bleiben, die nur noch ihn hatte? Keine Moral und kein Buch könne ihm die Entscheidung abnehmen, antwortete Sartre, er sei frei und müsse wählen. Als er im Oktober 1945 in Paris seinen Vortrag über den Existenzialismus hielt, drängten sich die Leute bis auf die Strasse, Philosophie war für einen Moment so gefragt wie ein Konzert. Sie traf den Nerv einer Generation, der Führer, Fahnen und fraglose Gewissheiten als Ausreden abhandengekommen waren. Freiheit als Last und Chance zugleich, das ist das Erbe dieser dunkelsten Jahre.",
      quellen: [
        { label: "Existentialismus (Wikipedia)", url: w("Existentialismus") },
        { label: "Hannah Arendt (Wikipedia)", url: w("Hannah_Arendt") },
      ],
    },
  },
  {
    epoche: "«Ende der Geschichte»",
    span: "1989–~2015",
    lead: "Der Kalte Krieg endet, der Markt scheint zu siegen, und im Überfluss der Möglichkeiten geht die Orientierung gerade dann verloren. Mit dem Fall der Mauer glauben viele, die grossen Konflikte seien vorbei und die liberale Demokratie habe endgültig gewonnen. Doch statt Ruhe kommen Beschleunigung, Vereinzelung und das Gefühl, in lauter Möglichkeiten den Halt zu verlieren.",
    leadMehr:
      "Bekannt machte den Ausdruck «Ende der Geschichte» Francis Fukuyama, 1989 in einem Aufsatz und 1992 im gleichnamigen Buch: Nach dem Zusammenbruch des Ostblocks schien die liberale Marktdemokratie alternativlos. Es folgten Globalisierung, Internet und ein Boom des Individualismus. «Selbstverwirklichung» wurde zum Leitwert. Rückblickend war es keine Ruhephase, sondern die Startrampe der digitalen Umwälzung. Fukuyama meinte damit nicht, es werde nichts mehr geschehen, sondern die liberale Demokratie könnte der Endpunkt der ideologischen Entwicklung sein. Spätestens seit den Krisen der 2010er-Jahre (Finanzkrise, Klima, neue Autoritarismen) ist diese These stark umstritten.",
    bilder: [
      {
        src: "/art/mauerfall.jpg",
        alt: "Grenzöffnung am Brandenburger Tor 1989",
        caption: "Mauerfall 1989, der Osten öffnet sich, ein System verschwindet über Nacht",
        credit: "Grenzöffnung am Brandenburger Tor, 22.12.1989 · Bundesarchiv Bild 183-1989-1222-016 · CC BY-SA 3.0 de",
        hintergrund:
          "Dieses Bild ist kein Gemälde, sondern eine Pressefotografie vom 22. Dezember 1989. Aufgenommen hat sie ein Fotograf des DDR-Nachrichtendienstes ADN, heute liegt sie im Bundesarchiv. Zu sehen ist der Moment, in dem am Brandenburger Tor ein Kran ein Mauersegment heraushebt, um den neuen Grenzübergang zu öffnen. Es geschah sechs Wochen nach der Maueröffnung vom 9. November 1989. Unter dem schwebenden Betonstück stehen Grenzsoldaten, Arbeiter und Schaulustige dicht beieinander. Das nächtliche Foto wurde zu einem Sinnbild für das friedliche Ende der deutschen Teilung.",
        contextNote:
          "Das Foto zeigt den Kipp-Punkt der Epoche «Ende der Geschichte». Ein ganzes System verschwindet friedlich, fast über Nacht. Was als Triumph der Freiheit gefeiert wurde, war für viele Biografien im Osten zugleich ein Boden-Verlust. Beides gehört zur Verunsicherung dieser Jahre.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "22. Dezember 1989",
            text: "Nachtaufnahme am Brandenburger Tor. Ein Kran hebt ein Segment aus der Berliner Mauer, Arbeiter und Schaulustige stehen darunter. Sechs Wochen nach dem 9. November wird hier der Übergang am Tor geöffnet, das Symbolbild des Systemwechsels.",
          },
          {
            x: 68,
            y: 42,
            zoom: 2,
            title: "Das schwebende Mauerstück",
            text: "Ein Betonsegment hängt am Haken, die «unüberwindbare» Grenze als Bauteil, das man herausheben kann. 28 Jahre teilte diese Wand die Stadt. Jetzt zeigt sich, auch sie war gemacht, nicht Schicksal.",
          },
          {
            /* Sass mitten auf dem Kranausleger. Jetzt auf der Säulenreihe des
               Tors, rechts des Auslegers, wo das Tor unverdeckt zu sehen ist. */
            x: 44,
            y: 56,
            zoom: 1.9,
            title: "Das Brandenburger Tor",
            text: "Dahinter die Säulen des Brandenburger Tors, jahrzehntelang im Sperrgebiet zwischen Ost und West. Dass ausgerechnet hier geöffnet wird, macht das Foto historisch. Das eingemauerte Wahrzeichen wird wieder ein Durchgang.",
          },
          {
            x: 55,
            y: 80,
            zoom: 2.1,
            title: "Die Menschen unten",
            text: "Bei Grenzsoldaten, Arbeitern und Zuschauern ist kaum zu unterscheiden, wer hier wen bewacht. Die Ordnung, die eben noch schiessen liess, baut nun selbst ab. Für Millionen beginnt eine Freiheit, die zugleich alle Sicherheiten auflöst.",
          },
        ],
      },
      {
        src: "/art/erde_nacht.jpg",
        alt: "Die Erde bei Nacht, erleuchtet von Städten",
        caption: "Eine vernetzte, elektrifizierte Welt, scheinbar grenzenlos",
        credit: "«Earth at Night» · NASA/NOAA, 2012 · gemeinfrei",
        hintergrund:
          "Dieses Bild ist keine gemalte Kunst, sondern eine wissenschaftliche Aufnahme der US-Behörden NASA und NOAA aus dem Jahr 2012. Es ist eine Montage aus Hunderten Aufnahmen des Satelliten Suomi NPP, denn es ist nie überall auf der Erde gleichzeitig Nacht. So hat der Planet in Wirklichkeit nie ausgesehen. Zu sehen ist die nächtliche Erde, auf der jedes Lichtpünktchen für menschliche Besiedlung und für Strom steht. Grell leuchten Europa, Ostasien und die US-Küsten, während weite Teile Afrikas, Südamerikas und Zentralasiens fast dunkel bleiben. Gerade als Konstruktion führt das Bild vor Augen, wie ungleich die vernetzte Welt verteilt ist.",
        contextNote:
          "Die nächtliche Erde macht die technische Seite der Epoche in einem Bild sichtbar, eine elektrifizierte, vernetzte Welt, deren Städte und Verkehrsachsen den Planeten in Lichtadern überziehen. Zugleich zeigt sie die Kehrseite. Die grellen Lichtbänder und die weiten dunklen Flächen führen die tiefe Ungleichheit dieser Vernetzung vor Augen.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "Die Erde bei Nacht (NASA, 2012)",
            text: "Ein aus vielen Satellitenaufnahmen zusammengesetztes Bild der nächtlichen Erde. Jedes Lichtpünktchen steht für menschliche Besiedlung, für Strom und Energie, die Ausbreitung der Menschheit in einem einzigen Blick.",
          },
          {
            /* Sass auf der Sahara, also auf einer der dunklen Flächen, um die
               es erst im nächsten Schritt geht. Jetzt auf dem hellen Band über
               Mittel- und Westeuropa; der Ausschnitt reicht bei diesem Zoom von
               der US-Ostküste bis Nordindien. */
            x: 51,
            y: 22,
            zoom: 1.9,
            title: "Lichtbänder des Netzes",
            text: "Grell leuchten Europa, das nördliche Indien, Ostasien und die US-Küsten. Wo Strom fliesst, ist auch das digitale Netz dicht. Die hellen Adern zeichnen die Landkarte der vernetzten, industrialisierten Welt nach.",
          },
          {
            x: 55,
            y: 60,
            zoom: 2.2,
            title: "Die dunklen Flächen",
            text: "Weite Teile Afrikas, Südamerikas und Zentralasiens bleiben nahezu dunkel. Diese Schatten erzählen die andere Hälfte der Geschichte. Die Vernetzung ist höchst ungleich verteilt. Das globale «Wir» umfasst längst nicht alle in gleicher Weise.",
          },
        ],
      },
    ],
    technologie: {
      text: "Seit Mitte der 1970er-Jahre gibt es den Personal Computer. Der IBM PC von 1981 macht ihn zum Standard. Ab 1989 entwickelt Tim Berners-Lee das World Wide Web, das CERN 1993 zur freien Nutzung freigibt. Beide Entwicklungen bringen Rechenkraft und Information in jeden Haushalt. Der genormte Container macht globalen Warentransport billig und schnell. Zusammen vernetzen und beschleunigen sie Wirtschaft und Alltag fast grenzenlos. Durchsetzen konnten sie sich, weil die Elektronik immer kleiner und billiger wurde (vom Transistor zum Mikrochip), weil militärische Forschung das Netz vorfinanzierte (ARPANET) und weil die Normung des Containers die Kosten des Welthandels einbrechen liess.",
      mehr: "Der Container hat einen Erfinder mit Namen: Der amerikanische Spediteur Malcom McLean liess 1956 einen umgebauten Tanker mit 58 Stahlkisten von Newark nach Houston fahren, weil ihn das teure Umladen von Hand ärgerte, und die Kosten für das Verladen einer Tonne Fracht sanken dadurch auf einen Bruchteil. Drei Jahrzehnte später reichte der Physiker Tim Berners-Lee am Forschungszentrum CERN einen Vorschlag für ein Hypertext-System ein, sein Vorgesetzter notierte darauf «vage, aber aufregend». 1993 gab das CERN diese Technik zur freien Nutzung frei, ohne Patent und ohne Gebühren, einer der folgenreichsten Verzichte der Wirtschaftsgeschichte. So senkten eine Blechkiste und ein Stück verschenkter Software gemeinsam die Kosten der Distanz: die eine für Waren, die andere für Informationen. Fabriken konnten dorthin wandern, wo die Löhne am tiefsten waren, und Nachrichten überallhin, wo ein Bildschirm stand. Die Welt wurde kleiner. Was das für Arbeit und Zusammenhalt bedeutet, verhandeln wir bis heute.",
      quellen: [
        { label: "World Wide Web (Wikipedia)", url: w("World_Wide_Web") },
        { label: "Das Ende der Geschichte (Wikipedia)", url: w("Das_Ende_der_Geschichte") },
      ],
    },
    verunsicherung: {
      text: "Besonders betroffen sind die Industriearbeiter des Westens, deren Fabriken in Billiglohnländer abwandern (Deindustrialisierung), und die Menschen des früheren Ostblocks, deren gesamtes politisches und wirtschaftliches System über Nacht verschwindet. Sicher geglaubte Biografien werden entwertet.",
      mehr: "In Detroit, einst die stolzeste Autostadt der Welt, halbierte sich die Einwohnerzahl innert weniger Jahrzehnte, ganze Strassenzüge standen leer. Im Ruhrgebiet schloss eine Zeche nach der anderen, 2018 fuhr auf Prosper-Haniel die letzte Schicht ein und mit den Fördertürmen verschwand eine ganze Lebensform aus Werkssiedlungen, Schichtplänen und Vereinsleben. Im Osten Deutschlands wickelte nach 1990 die Treuhandanstalt Tausende von Staatsbetrieben ab, Millionen Stellen gingen verloren, und was gestern als Lebensleistung galt, zählte auf dem neuen Arbeitsmarkt oft wenig. Ingenieurinnen sattelten um, Facharbeiter pendelten westwärts oder blieben zurück. Der Umbruch kam als Freiheit und als Entwertung zugleich, je nachdem, wo man stand. Solche Erfahrungen wirken lange nach, in Familien, in Wahlergebnissen und im Misstrauen gegen jedes neue Versprechen von Fortschritt.",
      quellen: [
        { label: "Deindustrialisierung (Wikipedia)", url: w("Deindustrialisierung") },
        { label: "Beschleunigung und Entfremdung, Hartmut Rosa (Wikipedia)", url: w("Beschleunigung_und_Entfremdung") },
      ],
    },
    philosophie: {
      text: "Die Postmoderne beschreibt diese Lage. Jean-François Lyotard erklärt 1979 das «Ende der grossen Erzählungen»: Es gibt nicht mehr die eine verbindliche Geschichte von Fortschritt oder Heil, sondern viele kleine, nebeneinander. Michel Foucault fragt zugleich, wer die Macht hat zu bestimmen, was als «normal» und «wahr» gilt.",
      mehr: "Lyotards berühmte Diagnose entstand als Auftragsarbeit: Der Universitätsrat der kanadischen Provinz Québec bestellte 1979 einen Bericht über das Wissen im Computerzeitalter und der Philosoph lieferte statt Verwaltungsprosa die These, die grossen Heilsgeschichten von Fortschritt und Befreiung hätten ihre Glaubwürdigkeit verbraucht. Foucault wiederum sass jahrelang in Archiven über Akten von Gefängnissen, Kliniken und Irrenhäusern. Er zeigte, wie unscheinbare Instrumente wie Register, Prüfungen und Statistiken festlegen, wer als krank, kriminell oder normal gilt: Macht verbietet nicht nur, sie vermisst, sortiert und benotet. Foucault starb 1984, lange bevor das Internet den Alltag erreichte, doch seine Fragen passen verblüffend gut auf Feeds, Rankings und Empfehlungsalgorithmen. Wer legt heute fest, was als normal angezeigt wird, und nach welchen Massstäben? Die Postmoderne hat vor allem diese Wachsamkeit hinterlassen, auch wenn ihr Name inzwischen historisch klingt.",
      quellen: [
        { label: "Postmoderne (Wikipedia)", url: w("Postmoderne") },
        { label: "Michel Foucault (Wikipedia)", url: w("Michel_Foucault") },
      ],
    },
  },
  {
    epoche: "Jetzt: Umwelt & KI",
    span: "heute",
    lead: "Klimakrise und Künstliche Intelligenz zugleich: Der Individualismus allein trägt nicht mehr. Es braucht ein neues Wir. Zum ersten Mal sind die Folgen unseres Handelns global und langfristig: Was wir heute tun, entscheidet über das Klima kommender Generationen. Und mit der KI tritt ein Gegenüber auf, das spricht und gestaltet, ohne Mensch zu sein. Das zwingt zur Frage, wer eigentlich handelt und wer verantwortlich ist.",
    leadMehr:
      "Zwei Umbrüche fallen zusammen: die ökologische Krise (Klima, Artensterben, Ressourcen) und die digitale (KI, Plattformen, Daten). Beide sind planetar und können von keinem Land und keinem Einzelnen allein gelöst werden. Forschende sprechen vom «Anthropozän», einem Erdzeitalter, das der Mensch selbst prägt. Die Leitfrage dieser Lernumgebung: Welche Schablone, welches «Wir» trägt uns durch eine Zeit, in der Menschen, Maschinen und Natur untrennbar verflochten sind?",
    bilder: [
      {
        src: "/art/erde_tag.jpg",
        alt: "«Blue Marble», die Erde aus dem All",
        caption: "Der eine Planet, verletzlich, geteilt, ohne Ersatz",
        credit: "«Blue Marble» · NASA (Apollo 17), 1972 · gemeinfrei",
        hintergrund:
          "Dieses Bild ist kein Gemälde, sondern eine Fotografie, die am 7. Dezember 1972 aus rund 29'000 km Entfernung entstand. Aufgenommen hat sie die Besatzung von Apollo 17, der bislang letzten bemannten Mondlandung. Zu sehen ist die Erde als ganze, runde Kugel, mit Wolkenwirbeln, Ozeanen und Kontinenten in einem einzigen Blick. Von hier oben sind keine Nationen und keine Grenzen erkennbar, nur ein einziger, verletzlicher Planet im schwarzen All. «Blue Marble» wurde zu einem der meistreproduzierten Fotos der Geschichte und zu einer Ikone der Umweltbewegung.",
        contextNote:
          "Der «Blue Marble» ist das Bild vom einen, gemeinsamen «Wir», die Erde als ein einziger, grenzenloser Planet. Genau dieses «Wir» steht heute unter doppeltem Druck, Klimakrise und eine Technik, die Wirklichkeit täuschend echt erzeugen kann. Wie sich aus lauter vernetzten Individuen wieder ein tragfähiges Wir bildet, ist die offene Frage, an der die Philosophie der Gegenwart arbeitet.",
        tour: [
          {
            x: 50,
            y: 50,
            zoom: 1,
            title: "«Blue Marble» (NASA, 1972)",
            text: "Aufgenommen von der Besatzung der Apollo-17-Mission auf dem Weg zum Mond, die Erde als ganze, runde Kugel. Das Bild ging um die Welt und veränderte, wie die Menschheit sich selbst und ihren Planeten sieht.",
          },
          {
            x: 50,
            y: 50,
            zoom: 1.7,
            title: "Ein Planet, keine Grenzen",
            text: "Von hier oben sind keine Nationen, keine Grenzen, keine Konflikte zu sehen, nur ein einziger, verletzlicher Planet im schwarzen All. Genau dieser Anblick machte das Bild zu einer Ikone der Umwelt- und Friedensbewegung.",
          },
          {
            x: 50,
            y: 44,
            zoom: 2,
            title: "Wolken, Meere, Kontinente",
            text: "Wolkenwirbel, Ozeane und Landmassen liegen in einem einzigen Blick beieinander, ein geschlossenes, zusammenhängendes System. Der «Blue Marble» wurde zum Bezugspunkt der Vorstellung eines globalen «Wir».",
          },
        ],
      },
      {
        src: "/art/wir-netz.png",
        alt: "Ein vernetztes «Wir»",
        caption: "Ein Geflecht aus Akteuren, menschlich und nicht-menschlich",
        credit: "«Suche nach Bildern» · Klaus Christ, 2024 · mit Genehmigung",
        hintergrund:
          "Dieses Werk ist kein Gemälde, sondern eine Installation der Gegenwartskunst, die der Künstler Klaus Christ 2024 schuf und die hier mit seiner Genehmigung gezeigt wird. Der Titel lautet «Suche nach Bildern». Dutzende Figuren und Objekte hängen an Fäden, die in einem alten Röhrenmonitor in der Mitte zusammenlaufen. So macht das Werk sichtbar, was an einer scheinbar einfachen Bildersuche im Internet alles beteiligt ist. Auf der einen Seite hängen Rohstoffe, Bergbau und Elektronikmüll, auf der anderen Seite die vielen Menschen vom Programmierer bis zur Nutzerin. Das Netz aus Fäden steht für ein «Wir», das keine einzelne Person ist, sondern ein Geflecht aus vielen Beteiligten.",
        contextNote:
          "Das Netz-Werk führt die Fäden der Gegenwart zusammen, Rechner, Kabel, Rechenzentren und KI, die eine simple Bildersuche möglich machen, und die Verunsicherung, dass in diesem Geflecht kaum noch zu sagen ist, wer eigentlich handelt. Anders als in früheren Epochen gibt es noch keine fertige philosophische Antwort. Die Schablone wird gerade gesucht, bei Latour, Haraway, Rosa und anderen.",
        tour: [
          {
            x: 50,
            y: 48,
            zoom: 1,
            title: "Ein Netz an der Museumswand",
            text: "«Suche nach Bildern» (2024) ist eine Installation über eine alltägliche Handlung, die Bildersuche im Internet. Dutzende Figuren und Objekte sind mit Fäden verbunden, die im Zentrum zusammenlaufen. Was mit einem Klick einfach aussieht, ist das Ergebnis eines riesigen, unsichtbaren Netzwerks.",
          },
          {
            x: 47,
            y: 42,
            zoom: 2.2,
            title: "Der Computer in der Mitte",
            text: "Im Zentrum steht ein alter Röhrenmonitor mit einer Weltkarte, darunter Tastatur und Maus, der Ort der Bildersuche selbst. Von hier laufen die Fäden nach allen Seiten.",
          },
          {
            x: 22,
            y: 26,
            zoom: 2.4,
            title: "Rohstoffe, Bergbau, Recycling",
            text: "Auf der einen Seite hängt die materielle Grundlage der digitalen Welt, Rohstoffe, Bergbau, Transport, Elektronikmüll. Jede Suche hat ein physisches Gewicht. Das «Digitale» ist alles andere als körperlos.",
          },
          {
            x: 55,
            y: 14,
            zoom: 2.4,
            title: "Die Menschen im Netz",
            text: "Oben und an den Rändern hängen die Menschen, Programmiererinnen, Künstler, Kabelhersteller, Nutzerinnen. Viele Hände ziehen an denselben Fäden. Das «Wir» von heute ist keine Person, sondern ein Geflecht aus vielen, oft einander unbekannten Beteiligten.",
          },
        ],
      },
    ],
    technologie: {
      text: "Künstliche Intelligenz (mit ChatGPT ab 2022 alltäglich), das Smartphone und globale, digital gesteuerte Lieferketten laufen auf einer noch immer fossilen Infrastruktur. Die Automatisierung erreicht nun Sprache und Kopfarbeit. Die Naturzerstörung erreicht mit der Klimakrise erstmals eine überlebensbedrohende Grössenordnung. Den grössten Anteil daran hat der Energieverbrauch: Jede Technik, die läuft, braucht Energie, und solange die aus Kohle, Öl und Gas kommt, heizt jede Nutzung mit. Dazu kommen Quellen ohne Stecker, das Methan der Viehhaltung und die Rodung der Wälder. Die KI setzte sich nicht wegen einer neuen Idee durch (die ist alt), sondern weil drei Grundlagen zusammenkamen: riesige Datenmengen aus dem Internet, billige Parallel-Rechenleistung (Grafikchips) und die Transformer-Architektur von 2017, dazu enormes privates Kapital.",
      mehr: "Der Traum hinter dieser Technik ist uralt: Die griechische Sage erzählt vom Bronzeriesen Talos, der Kretas Küste bewachte, die Prager Legende vom Golem aus Lehm und 1818 liess Mary Shelley ihren Doktor Frankenstein ein künstliches Wesen erschaffen, das seinem Schöpfer entglitt. Der Fachbegriff stand 1955 erstmals im Antrag für eine Sommer-Werkstatt über «artificial intelligence» am Dartmouth College; der Antrag hielt grosse Fortschritte binnen weniger Monate für möglich und 1956 kam die kleine Forschergruppe dort zusammen. Stattdessen folgten Jahrzehnte, in denen die Erwartungen mehrfach zusammenbrachen, man spricht von «KI-Wintern». Umso abrupter kam der Durchbruch im Alltag: ChatGPT erreichte nach dem Start Ende 2022 innert rund zwei Monaten gegen hundert Millionen Nutzerinnen und Nutzer, schneller als jede Verbraucher-Anwendung zuvor. Hinter der mühelosen Oberfläche stehen allerdings sehr irdische Anlagen, Rechenzentren, deren Strom- und Wasserbedarf mit dem ganzer Städte verglichen wird. Dass diese Technik als körperloses Gegenüber erscheint, ist vielleicht ihre grösste Täuschung. Ähnlich unsichtbar bleibt, was unser Verbrauch kostet. Der Erdüberlastungstag benennt den Tag, an dem die Menschheit aufgebraucht hat, was die Erde in einem Jahr nachliefern kann: 1971 fiel er auf den 20. Dezember, 2025 auf den 24. Juli. Dass er 2026 wieder etwas später lag, am 30. Juli, kam allerdings nicht von sparsamerem Leben, sondern von neu berechneten Daten. Wie es aussieht, wenn die Rechnung nicht aufgeht, lässt sich vor der Haustür ablesen: Das Volumen der Schweizer Gletscher hat sich zwischen 1931 und 2016 halbiert, und von 2016 bis 2022 kamen weitere zwölf Prozent Verlust dazu.",
      quellen: [
        { label: "Künstliche Intelligenz (Wikipedia)", url: w("Künstliche_Intelligenz") },
        { label: "Anthropozän (Wikipedia)", url: w("Anthropozän") },
      ],
    },
    verunsicherung: {
      text: "Betroffen sind die junge Generation (ihre Klimazukunft), die Wissens- und Kreativberufe (durch KI) und der globale Süden, der die Folgen der Erwärmung am härtesten trägt. Eine Verunsicherung trifft dabei alle: Bei Text, Bild und Stimme lässt sich immer schwerer unterscheiden, was echt ist. Und erstmals stehen ausdrücklich auch nicht-menschliche Akteure im Blick: Arten, das Klima und Ökosysteme, die nicht mitreden können.",
      mehr: "Im August 2018 setzte sich eine Fünfzehnjährige mit einem handgemalten Schild vor das schwedische Parlament, ein Jahr später folgten Millionen Jugendliche weltweit ihrem Schulstreik fürs Klima: Die Betroffenen der Zukunft meldeten sich als politische Kraft. 2021 hielt der Aussenminister des Inselstaats Tuvalu seine Videobotschaft an die Weltklimakonferenz im Anzug am Rednerpult, das knietief im Meer stand, um zu zeigen, was der steigende Meeresspiegel für sein Land bedeutet. Und 2023 streikten in Hollywood die Drehbuchautorinnen und Drehbuchautoren 148 Tage lang, erstmals war der Umgang mit KI ein zentraler Streitpunkt eines grossen Arbeitskampfs; am Ende standen Regeln dazu im Vertrag und die Schauspielgewerkschaft erreichte im selben Jahr Ähnliches. Zugleich verschob sich der Boden im Alltag: Seit 2023 lassen sich Stimmen mit geringem Aufwand täuschend echt klonen, und vor der Europawahl 2024 kursierten KI-Fälschungen als Propaganda. Wer bei einer Aufnahme nicht mehr weiss, ob sie echt ist, verliert etwas, das vorher niemand eigens prüfen musste. Vier Szenen, ein Muster: Die Verunsicherung hat Gesichter, aber keinen einzelnen Verursacher und sie verteilt sich ungleich über Generationen, Berufe und Weltgegenden. Wer sie aushalten will, ohne zu erstarren oder abzustumpfen, braucht mehr als private Zuversicht. Genau darum kreist die Suche nach einem neuen, tragfähigen Wir.",
      quellen: [
        { label: "Klimakrise / globale Erwärmung (Wikipedia)", url: w("Globale_Erwärmung") },
        { label: "Künstliche Intelligenz (Wikipedia)", url: w("Künstliche_Intelligenz") },
      ],
    },
    philosophie: {
      text: "Bruno Latour (1947–2022) liefert mit der Akteur-Netzwerk-Theorie eine neue Sichtweise: Kein Akteur handelt allein. Wirkung entsteht im Geflecht von Menschen UND Dingen. Um die Krisen zu verstehen, müsse man die Abhängigkeiten ernst nehmen, auch die von dem, was nicht Mensch ist: Klima, Viren, Technik, KI.",
      mehr: "Latour begann als eine Art Feldforscher unter Wissenschaftlern: In den 1970er-Jahren beobachtete er zwei Jahre lang ein kalifornisches Labor, so wie Ethnologen ein fremdes Dorf beobachten, und beschrieb, wie Fakten nicht einfach gefunden, sondern in einem Geflecht aus Menschen, Geräten und Texten hergestellt werden. Später schlug er ein «Parlament der Dinge» vor, eine Politik, in der auch Flüsse, Klima und Techniken vertreten wären, weil sie längst mithandeln. Was einst exzentrisch klang, liest sich heute fast wie eine Alltagsbeschreibung: Ein Virus legt den Planeten still, ein Algorithmus entscheidet über Kredite mit, ein Fluss erhält in Neuseeland eine Rechtspersönlichkeit. Latour starb im Oktober 2022, wenige Wochen bevor ChatGPT erschien, die Debatte darüber, wie viel «Akteur» in einer solchen Maschine steckt, erlebte er nicht mehr. Seine Denkfigur aber liegt bereit: Verantwortung verschwindet nicht, wenn viele mithandeln, sie muss neu verteilt und benannt werden. Diese Linie führt weiter: Der Kyotoer Philosoph Yasuo Deguchi verschiebt das Handeln vom «Ich» auf ein «Wir», das Menschen, andere Lebewesen und Artefakte einschliesst, und schlägt vor, KI als Gefährtin zu behandeln statt als Dienerin. Gegen diese Ausweitung lässt sich Hannah Arendt stellen: Sie führte 1958 die Natalität in ihre Theorie des Handelns ein, weil dem Neuankömmling «die Fähigkeit zukommt, selbst einen neuen Anfang zu machen». Arendt schrieb lange vor der KI, doch genau hier liegt die offene Frage dieser Epoche: Heisst Handeln, in einem Geflecht mitzuwirken, oder heisst es, von selbst anzufangen? Vielleicht beginnt genau hier die Schablone, die dieser Epoche noch fehlt.",
      quellen: [
        { label: "Akteur-Netzwerk-Theorie (Wikipedia)", url: w("Akteur-Netzwerk-Theorie") },
        { label: "Bruno Latour (Wikipedia)", url: w("Bruno_Latour") },
      ],
    },
  },
];

export default function VerunsicherungsEpochen({ className = "" }: { className?: string }) {
  const gesamt = EPOCHEN.length * BAUSTEINE.length;
  const [offen, setOffen] = useState<Set<number>>(new Set());
  const [gelesen, setGelesen] = useState<Set<number>>(new Set());
  const [leadOffen, setLeadOffen] = useState<Set<number>>(new Set());
  const [zoom, setZoom] = useState<{ ep: number; bild: number } | null>(null);

  useEffect(() => {
    function restore() {
      const idx = leseSpurenIndices(SPUR).filter((i) => i >= 0 && i < gesamt);
      if (idx.length === 0) return;
      setGelesen((prev) => {
        const nx = new Set(prev);
        idx.forEach((i) => nx.add(i));
        return nx;
      });
    }
    restore();
    void zieheSpurenAusCloud();
    void zieheGewichtungAusCloud();
    window.addEventListener(SPUR_EVENT, restore);
    return () => window.removeEventListener(SPUR_EVENT, restore);
  }, [gesamt]);

  // Welche Epochen inhaltlich betreten wurden (mind. ein Baustein geöffnet) —
  // ans Orakel melden, damit die KI den inhaltlichen Weg mitdeuten kann.
  useEffect(() => {
    const eiSet = new Set<number>();
    gelesen.forEach((gi) => eiSet.add(Math.floor(gi / BAUSTEINE.length)));
    const labels = [...eiSet]
      .sort((a, b) => a - b)
      .map((ei) => EPOCHEN[ei]?.epoche)
      .filter((s): s is string => Boolean(s));
    melde(SPUR, {
      bereich: "Philosophie in Zeiten der Verunsicherung",
      flaechenGefuellt: 0,
      flaechenTotal: 0,
      labels,
    });
  }, [gelesen]);

  // Alle Bausteine-Titel registrieren — für die Sternenkarte im Orakel.
  useEffect(() => {
    EPOCHEN.forEach((e, ei) =>
      BAUSTEINE.forEach((bs, ti) =>
        merkeInhalt(`${SPUR}:${ei * BAUSTEINE.length + ti}`, `${e.epoche} · ${bs.label}`),
      ),
    );
  }, []);

  /**
   * Dasselbe für die Epochenbilder. `BildZoom` registriert einen Bildtitel
   * erst, wenn dort eine Führung läuft — wer eine Führung nie öffnet, hinter-
   * lässt für dieses Bild keinen Namen, und in der Knotenkarte des Orakels
   * stand dann statt des Titels eine Ersatzbezeichnung. Weil die Karte die
   * Zähler ALLER Browser zeigt, betraf das fast jedes Bild.
   *
   * ID und Titel müssen genau dem entsprechen, was `BildZoom` schreibt
   * (`spurKey` unten: `…:epochen-bild:{Epoche}`, Titel `{Epoche} · {alt}`),
   * sonst entstehen zwei Einträge für dasselbe Bild.
   */
  useEffect(() => {
    EPOCHEN.forEach((e, ei) =>
      e.bilder.forEach((b, bi) => {
        merkeInhalt(`philosophische-perspektive:epochen-bild:${ei}:${bi}`, `${e.epoche} · ${b.alt}`);
        /* Und der Infopunkt «Hintergrund zum Bild» daneben, aus demselben Grund:
           Sein Titel entstand bisher erst beim Aufklappen (über `merkeVertiefung`
           in InfoPunkt), darum stand im Register «Vertieft» der Knotenkarte
           «Epochen · Punkt 0.1». Wortlaut und ID müssen zu `spurId`/`spurTitel`
           unten passen, sonst gibt es zwei Einträge für dieselbe Sache. */
        merkeInhalt(
          `${SPUR}:bildinfo:${ei}:${bi}`,
          `${e.epoche} · Hintergrund zu «${b.caption}»`,
        );
      }),
    );
  }, []);

  /** Zu welcher Epoche ein Baustein-Index gehört. */
  const epocheVon = (gi: number) => Math.floor(gi / BAUSTEINE.length);

  function toggle(gi: number, el?: HTMLElement | null) {
    const wirdGeoeffnet = !offen.has(gi);
    const ei = epocheVon(gi);
    setOffen((prev) => {
      // Beim Öffnen bleibt nur die eigene Epoche aufgeschlagen. Über acht
      // Epochen sammelten sich sonst beliebig viele offene Texte, und man
      // verlor beim Scrollen den Überblick, wo man gerade ist.
      const nx = wirdGeoeffnet
        ? new Set([...prev].filter((k) => epocheVon(k) === ei))
        : new Set(prev);
      if (nx.has(gi)) nx.delete(gi);
      else nx.add(gi);
      return nx;
    });
    // Auch die «Mehr wissen»-Einordnung der verlassenen Epochen zuklappen.
    if (wirdGeoeffnet) setLeadOffen((prev) => new Set([...prev].filter((k) => k === ei)));
    if (!gelesen.has(gi)) {
      setGelesen((prev) => new Set(prev).add(gi));
      merkeSpur(`${SPUR}:${gi}`);
    }
    // Beim Öffnen den Baustein an den oberen Rand holen, aber nur wenn er sonst
    // nicht lesbar wäre. Immer zu scrollen ruckt ohne Not (siehe scrollen.ts).
    if (wirdGeoeffnet) zeigeBeimOeffnen(el ?? null);
  }

  return (
    <section aria-label="Philosophie in Zeiten der Verunsicherung" className={className}>
      <div className="mb-md flex items-center gap-xs text-label-md uppercase tracking-wider text-on-surface-variant">
        <span className="material-symbols-outlined text-[18px] text-tertiary">
          {gelesen.size === gesamt ? "done_all" : "unfold_more"}
        </span>
        {gelesen.size === 0
          ? `${EPOCHEN.length} Epochen, je drei Bausteine zum Aufklappen und Bewerten`
          : `${gelesen.size} von ${gesamt} Bausteinen geöffnet`}
      </div>

      <div className="space-y-lg">
        {EPOCHEN.map((e, ei) => (
          <article
            key={ei}
            className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-bright"
          >
            {/* Kopf */}
            <div className="border-b border-outline-variant bg-surface-container-low p-md sm:p-lg">
              <p className="text-label-sm uppercase tracking-wider text-tertiary">{e.span}</p>
              <h3 className="mt-xs text-headline-sm text-on-surface">{e.epoche}</h3>
              <p className="mt-xs max-w-3xl text-body-md text-on-surface-variant">
                {/* Wie `leadMehr` durchs Glossar, damit Wendungen wie «Fall der
                    Mauer» ihre Erklärung tragen. */}
                <GlossarText text={e.lead} />
              </p>
              <button
                type="button"
                onClick={() => {
                  // «Mehr wissen» ordnet die Epoche ein: zählt als Vertiefung.
                  const wirdGeoeffnet = !leadOffen.has(ei);
                  if (wirdGeoeffnet) {
                    merkeVertiefung(`${SPUR}:einordnung:${ei}`, `${e.epoche} · Einordnung`);
                  }
                  setLeadOffen((prev) => {
                    // Beim Öffnen bleibt nur diese Epoche aufgeschlagen.
                    const nx = wirdGeoeffnet ? new Set<number>() : new Set(prev);
                    if (nx.has(ei)) nx.delete(ei);
                    else nx.add(ei);
                    return nx;
                  });
                  // Auch die Bausteine der verlassenen Epochen zuklappen.
                  if (wirdGeoeffnet) {
                    setOffen((prev) => new Set([...prev].filter((k) => epocheVon(k) === ei)));
                  }
                }}
                aria-expanded={leadOffen.has(ei)}
                className="mt-sm inline-flex items-center gap-xs rounded-full border border-outline-variant bg-surface-bright px-sm py-xs text-label-md text-on-surface-variant transition-colors hover:border-tertiary hover:text-tertiary"
              >
                <span className="material-symbols-outlined text-[16px] text-tertiary">
                  {leadOffen.has(ei) ? "expand_less" : "menu_book"}
                </span>
                {leadOffen.has(ei) ? "Weniger" : "Mehr wissen"}
              </button>
              {leadOffen.has(ei) && (
                <p className="animate-frame-in mt-sm max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
                  <GlossarText text={e.leadMehr} />
                </p>
              )}
            </div>

            {/* Zwei Kunstwerke — anklicken öffnet den Zoom-Viewer */}
            <div className="grid gap-md p-md sm:grid-cols-2 sm:p-lg">
              {e.bilder.map((b, bi) => (
                <figure key={bi} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setZoom({ ep: ei, bild: bi })}
                    aria-label={`${b.alt}, vergrössern und zoomen`}
                    className="group relative block w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.src}
                      alt={b.alt}
                      loading="lazy"
                      className="max-h-72 w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-inverse-surface/75 px-2 py-1 text-label-sm text-inverse-on-surface shadow-sm transition-transform group-hover:scale-105">
                      <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                      Anklicken &amp; Bildstellen entdecken
                    </span>
                  </button>
                  <figcaption className="mt-xs text-body-sm text-on-surface">
                    {b.caption}
                    <span className="mt-0.5 block text-label-sm text-on-surface-variant opacity-80">
                      {b.credit}
                    </span>
                    <InfoPunkt
                      className="mt-xs"
                      label="Hintergrund zum Bild"
                      spurId={`${SPUR}:bildinfo:${ei}:${bi}`}
                      spurTitel={`${e.epoche} · Hintergrund zu «${b.caption}»`}
                    >
                      <GlossarText text={b.hintergrund} />
                    </InfoPunkt>
                    {/* Merkzeichen direkt bei der Miniatur, nicht erst im Zoom:
                        So lässt sich auch im Nachhinein rasch entscheiden, ohne
                        jedes Bild noch einmal zu öffnen. Für jedes Bild, ohne
                        Schalter in den Daten. */}
                    <KartenAktion
                      className="mt-sm"
                      wunschId={`wunsch:${SPUR}-bild:${ei}:${bi}`}
                      titel={`${e.epoche} · ${b.alt}`}
                    />
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* Drei bewertbare Bausteine */}
            <ul className="divide-y divide-outline-variant border-t border-outline-variant">
              {BAUSTEINE.map((bs, ti) => {
                const gi = ei * BAUSTEINE.length + ti;
                const auf = offen.has(gi);
                const schon = gelesen.has(gi);
                const inhalt = e[bs.key];
                return (
                  <li key={ti} className="scroll-mt-24">
                    <button
                      type="button"
                      onClick={(ev) => toggle(gi, ev.currentTarget.parentElement)}
                      aria-expanded={auf}
                      className="flex w-full items-center gap-sm px-md py-sm text-left outline-none transition-colors hover:bg-surface-container focus-visible:bg-surface-container sm:px-lg"
                    >
                      <span
                        className={
                          "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full " +
                          (schon
                            ? "bg-tertiary text-on-tertiary"
                            : "bg-tertiary-container text-on-tertiary-container")
                        }
                      >
                        {/* Nach dem Öffnen ein Haken statt des Bausteins-Symbols,
                            gleiches Muster wie bei den Kriterien in «Vorhang auf».
                            Welcher Baustein es ist, sagt der Titel daneben. */}
                        <span className="material-symbols-outlined text-[17px]">
                          {schon ? "check" : bs.icon}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1 text-body-lg font-medium text-on-surface">
                        {bs.label}
                      </span>
                      <span
                        className={
                          "material-symbols-outlined flex-shrink-0 text-[22px] text-on-surface-variant transition-transform duration-300 " +
                          (auf ? "rotate-180" : "")
                        }
                      >
                        expand_more
                      </span>
                    </button>
                    {auf && (
                      <div className="animate-frame-in px-md pb-md pl-[3.25rem] sm:px-lg sm:pl-[4rem]">
                        <p className="text-body-md leading-relaxed text-on-surface">
                          <GlossarText text={inhalt.text} />
                        </p>
                        <GewichtungWahl
                          className="mt-md"
                          stapeln
                          prefix={bs.gewPrefix}
                          index={ei}
                          frage={bs.gewFrage}
                          stufen={bs.gewStufen}
                        />
                        <KartenAktion
                          mehr={
                            <span className="block">
                              <GlossarText text={inhalt.mehr} />
                              {inhalt.quellen.length > 0 && (
                                <span className="mt-sm block text-label-sm text-on-surface-variant">
                                  Verweise:{" "}
                                  {inhalt.quellen.map((q, qi) => (
                                    <span key={qi}>
                                      {qi > 0 && " · "}
                                      <a
                                        href={q.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-tertiary underline underline-offset-2 hover:text-on-surface"
                                      >
                                        {q.label}
                                      </a>
                                    </span>
                                  ))}
                                </span>
                              )}
                            </span>
                          }
                          wunschId={`wunsch:${SPUR}:${gi}`}
                          titel={`${e.epoche} · ${bs.label}`}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>

      {zoom && (
        <BildZoom
          images={EPOCHEN[zoom.ep].bilder.map((b) => ({
            src: b.src,
            alt: b.alt,
            caption: b.caption,
            credit: b.credit,
            einordnung: b.hintergrund,
            tour: b.tour,
            contextNote: b.contextNote,
          }))}
          startIdx={zoom.bild}
          epoch={EPOCHEN[zoom.ep].epoche}
          spurKey={`philosophische-perspektive:epochen-bild:${zoom.ep}`}
          onClose={() => setZoom(null)}
        />
      )}
    </section>
  );
}
