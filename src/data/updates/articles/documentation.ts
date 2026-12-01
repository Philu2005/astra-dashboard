import { UpdateEntry } from '../types';

export const documentationArticle: UpdateEntry = {
  id: 'documentation',
  title: 'Die Astra-Dokumentation ist da',
  description: 'Damit die Einrichtung und Verwendung von Astra einfacher nachvollziehbar wird, habe ich eine zentrale Dokumentation erstellt. Dort findest du Anleitungen, Erklärungen und Informationen zu den vorhandenen Funktionen.',
  category: 'Dokumentation',
  illustration: 'documentation',
  date: '25. Nov 2026',
  tags: ['Dokumentation', 'Update'],
  readTime: '4 Min. Lesezeit',
  author: {
    name: 'Astra Developer',
    role: 'Lead Developer'
  },
  detailHeadline: 'Eine zentrale Anlaufstelle für alles rund um Astra.',
  detailIntro: 'Je mehr Funktionen Astra bekommt, desto wichtiger wird eine gute Dokumentation. Ich habe in den letzten Wochen daran gearbeitet, eine übersichtliche und verständliche Anlaufstelle zu schaffen, die dir bei der Einrichtung und täglichen Nutzung von Astra hilft. Keine endlosen Textwände, sondern klare Anleitungen, die direkt auf den Punkt kommen.',
  sections: [
    {
      title: 'Warum eine eigene Dokumentation?',
      content: 'Bisher haben sich viele Nutzer die Informationen zu Astra aus verschiedenen Quellen zusammengesucht – Discord-Nachrichten, kurze Hilfetexte im Bot oder einfach durch Ausprobieren. Das funktioniert bei einfachen Befehlen, aber sobald es um die Konfiguration von AutoMod-Regeln, Ticket-Panels oder das Levelsystem geht, braucht man eine verlässliche Referenz. Genau das soll die Dokumentation sein: ein Ort, an dem du jederzeit nachschlagen kannst, wie etwas funktioniert und wie du es einrichtest.'
    },
    {
      title: 'Aufbau und Struktur',
      content: 'Die Dokumentation ist nach Funktionsbereichen gegliedert. Du findest Abschnitte zu den einzelnen Modulen von Astra – von der Moderation über das Ticketsystem bis hin zu den Community-Features. Jeder Bereich enthält eine Einführung, die erklärt, was das Modul kann, und anschließend konkrete Anleitungen zur Einrichtung. Ich habe versucht, die Texte so zu schreiben, dass auch Nutzer ohne technischen Hintergrund damit zurechtkommen.',
      list: [
        'Übersichtliche Gliederung nach Modulen',
        'Schritt-für-Schritt-Anleitungen zur Einrichtung',
        'Erklärungen zu den wichtigsten Befehlen',
        'Informationen zu den Dashboard-Funktionen'
      ]
    },
    {
      title: 'Für wen ist die Dokumentation gedacht?',
      content: 'Eigentlich für alle, die Astra nutzen. Serveradministratoren finden dort die Informationen, die sie für die Ersteinrichtung brauchen. Moderatoren können nachlesen, wie das Warnsystem oder der AutoMod funktioniert. Und auch für Nutzer, die einfach wissen wollen, was Astra alles kann, ist die Dokumentation ein guter Startpunkt. Mir war wichtig, dass die Texte verständlich sind und nicht in technischem Jargon untergehen.'
    },
    {
      title: 'Weiterentwicklung',
      content: 'Die Dokumentation ist kein abgeschlossenes Projekt. Mit jedem neuen Feature, das ich für Astra entwickle, kommen auch neue Anleitungen dazu. Außerdem plane ich, häufig gestellte Fragen und Troubleshooting-Tipps zu ergänzen, damit du bei Problemen schnell eine Lösung findest. Wenn dir etwas fehlt oder unklar ist, freue ich mich über Feedback – das hilft mir, die Dokumentation kontinuierlich zu verbessern.'
    }
  ],
  highlights: [
    'Zentrale Anlaufstelle für alle Astra-Funktionen',
    'Verständliche Schritt-für-Schritt-Anleitungen',
    'Nach Modulen gegliederte Struktur',
    'Wird mit jedem Update erweitert'
  ],
  closingSentence: 'Gute Software verdient eine gute Dokumentation – und Astra bekommt genau das.'
};
