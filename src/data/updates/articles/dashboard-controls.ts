import { UpdateEntry } from '../types';

export const dashboardControlsArticle: UpdateEntry = {
  id: 'dashboard-controls',
  title: 'Einstellungen, die sich richtig anfühlen – überarbeitete Bedienelemente',
  description: 'Die Bedienelemente im Astra Dashboard wurden modernisiert. Neue Auswahlmenüs mit gruppierten Optionen, übersichtliche Mehrfachauswahl mit Chips und überarbeitete Schalter im Astra-Design sorgen für eine angenehmere Konfiguration.',
  category: 'Dashboard',
  illustration: 'dashboard-controls',
  date: '24. Nov 2026',
  tags: ['Dashboard', 'Improvements'],
  readTime: '5 Min. Lesezeit',
  author: {
    name: 'Astra Developer',
    role: 'Lead Developer'
  },
  detailHeadline: 'Kleine Details, großer Unterschied – wie sich das Dashboard jetzt bedienen lässt.',
  detailIntro: 'Funktionen sind wichtig, aber wie sie sich anfühlen, ist es genauso. Ich habe in den letzten Wochen die Bedienelemente im Astra Dashboard überarbeitet – nicht weil die alten kaputt waren, sondern weil ich wollte, dass sich jede Einstellung intuitiv und angenehm anfühlt. Von den Auswahlmenüs über die Schalter bis hin zur Mehrfachauswahl: Alles wurde modernisiert und an das Astra-Design angepasst.',
  sections: [
    {
      title: 'Warum die Standard-Bedienelemente nicht ausreichten',
      content: 'Browser bringen von Haus aus eigene Formularelemente mit – Dropdowns, Checkboxen, Toggles. Die funktionieren, sehen aber auf jedem System anders aus und passen selten zum Design einer Anwendung. Im Astra Dashboard war das besonders auffällig: Die dunkle, moderne Oberfläche wurde an manchen Stellen von generischen Systemelementen unterbrochen, die optisch nicht dazugehörten. Das wollte ich ändern. Jedes Bedienelement sollte sich nahtlos in das Astra-Design einfügen und gleichzeitig besser bedienbar sein als die Standardvariante.'
    },
    {
      title: 'Modernisierte Auswahlmenüs',
      content: 'Die neuen Auswahlmenüs sind einer der sichtbarsten Unterschiede. Statt eines einfachen Dropdowns öffnet sich jetzt ein übersichtliches Menü mit gruppierten Optionen und passenden Icons. Wenn du beispielsweise eine AutoMod-Aktion auswählst, siehst du die verfügbaren Aktionen klar strukturiert – mit einem Icon, das sofort zeigt, worum es geht. Das macht die Auswahl schneller und reduziert Fehler, weil du auf einen Blick erkennst, was jede Option bewirkt.',
      list: [
        'Gruppierte Optionen für bessere Übersicht',
        'Passende Icons neben jeder Auswahloption',
        'Einheitliches dunkles Design mit Astra-Akzenten',
        'Klare visuelle Hierarchie innerhalb der Menüs'
      ]
    },
    {
      title: 'Mehrfachauswahl mit Chips',
      content: 'Bei Einstellungen, die mehrere Werte gleichzeitig erlauben, habe ich eine Chip-basierte Mehrfachauswahl eingebaut. Ausgewählte Optionen werden als kompakte Chips dargestellt, die du einzeln wieder entfernen kannst. Das ist deutlich übersichtlicher als eine lange Liste mit Häkchen, besonders wenn du viele Optionen gleichzeitig aktiv hast. Du siehst sofort, was ausgewählt ist, und kannst gezielt einzelne Einträge anpassen, ohne die gesamte Auswahl neu treffen zu müssen.'
    },
    {
      title: 'Überarbeitete Schalter im Astra-Design',
      content: 'Die Schalter zum Aktivieren und Deaktivieren von Funktionen haben ein komplett neues Design bekommen. Der neue StyledSwitch verwendet die Astra-Farbpalette: Im aktiven Zustand leuchtet er in Astra Purple, im inaktiven Zustand bleibt er dezent und dunkel. Die Animation beim Umschalten ist flüssig und gibt dir ein direktes visuelles Feedback. Mir war wichtig, dass du bei jedem Schalter sofort erkennst, ob eine Funktion aktiv ist oder nicht – ohne nachdenken zu müssen.'
    },
    {
      title: 'Einheitliche Bedienung in allen Modulen',
      content: 'Die überarbeiteten Bedienelemente sind nicht auf ein einzelnes Modul beschränkt. Egal ob du AutoMod-Regeln konfigurierst, Ticket-Panels einrichtest oder Moderationseinstellungen anpasst – überall begegnen dir dieselben hochwertigen Komponenten. Diese Konsistenz ist kein Zufall, sondern Absicht. Wenn sich ein Auswahlmenü in der Moderation genauso verhält wie in der Ticketverwaltung, musst du nicht jedes Mal neu lernen, wie die Bedienung funktioniert. Das spart Zeit und macht die gesamte Dashboard-Erfahrung angenehmer.'
    }
  ],
  highlights: [
    'Neue Auswahlmenüs mit gruppierten Optionen und Icons',
    'Chip-basierte Mehrfachauswahl für bessere Übersicht',
    'StyledSwitch mit Astra-Purple-Akzent und flüssiger Animation',
    'Einheitliche Bedienelemente in allen Dashboard-Modulen'
  ],
  closingSentence: 'Gute Bedienelemente fallen nicht auf – sie sorgen einfach dafür, dass sich alles richtig anfühlt. Und genau das war mein Ziel für das Astra Dashboard.'
};
