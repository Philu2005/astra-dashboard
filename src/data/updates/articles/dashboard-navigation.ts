import { UpdateEntry } from '../types';

export const dashboardNavigationArticle: UpdateEntry = {
  id: 'dashboard-navigation',
  title: 'Mehr Übersicht, weniger Suchen – die neue Dashboard-Navigation',
  description: 'Die Navigation im Astra Dashboard wurde grundlegend überarbeitet. Modulare Bereiche, eine klare Struktur und eine bessere Trennung der Verwaltungsfunktionen sorgen dafür, dass du schneller findest, was du suchst.',
  category: 'Dashboard',
  illustration: 'dashboard-navigation',
  date: '12. Nov 2026',
  tags: ['Dashboard', 'Improvements'],
  readTime: '5 Min. Lesezeit',
  author: {
    name: 'Astra Developer',
    role: 'Lead Developer'
  },
  detailHeadline: 'Eine Navigation, die mitdenkt – statt im Weg zu stehen.',
  detailIntro: 'Wenn man ein Dashboard mit immer mehr Funktionen ausstattet, passiert schnell etwas Unangenehmes: Die Navigation wird unübersichtlich. Genau das wollte ich bei Astra vermeiden. Deshalb habe ich die gesamte Dashboard-Navigation neu strukturiert – mit dem Ziel, dass du jede Einstellung in wenigen Klicks erreichst, ohne dich durch verschachtelte Menüs zu kämpfen.',
  sections: [
    {
      title: 'Warum die Navigation überarbeitet werden musste',
      content: 'Als ich die ersten Dashboard-Module entwickelt habe, war die Struktur noch relativ einfach: Moderation, Tickets, fertig. Aber mit jedem neuen Modul – AutoMod-Konfiguration, Warnungsverwaltung, Modlog, Ticket-Panels – wurde die bisherige Navigation enger. Einstellungen, die eigentlich zusammengehören, lagen plötzlich an verschiedenen Stellen. Das hat mich selbst beim Testen gestört, und ich wusste, dass es Nutzern genauso gehen würde. Also habe ich die Navigation von Grund auf neu gedacht.'
    },
    {
      title: 'Modulare Bereiche statt langer Listen',
      content: 'Das Herzstück der neuen Navigation ist die modulare Aufteilung. Jeder Funktionsbereich von Astra – Moderation, Tickets, und weitere – hat seinen eigenen klar abgegrenzten Bereich im Dashboard. Innerhalb eines Moduls findest du dann die zugehörigen Unterseiten. Bei der Moderation sind das beispielsweise die AutoMod-Übersicht, die AutoMod-Konfiguration, die Warnungsverwaltung und das Modlog. Bei den Tickets findest du die Übersicht, offene Tickets, Ticket-Panels, die Konfiguration und das Ticket-Log.',
      list: [
        'Moderation: AutoMod-Übersicht, AutoMod-Konfiguration, Warnungen, Modlog',
        'Tickets: Übersicht, offene Tickets, Panels, Konfiguration, Log',
        'Jedes Modul mit eigener Navigationsstruktur',
        'Klare Trennung zwischen den Verwaltungsbereichen'
      ]
    },
    {
      title: 'Einheitlicher Aufbau der Module',
      content: 'Mir war wichtig, dass sich jedes Modul gleich anfühlt. Egal ob du die Moderation oder die Tickets verwaltest – der grundsätzliche Aufbau ist immer derselbe: eine Übersichtsseite, die dir den aktuellen Stand zeigt, und darunter die einzelnen Konfigurationsseiten. Das klingt simpel, macht aber einen großen Unterschied. Wenn du einmal verstanden hast, wie ein Modul aufgebaut ist, findest du dich in allen anderen sofort zurecht. Ich habe bewusst darauf geachtet, dass die Seitenstruktur konsistent bleibt, damit du nicht bei jedem Modul neu überlegen musst, wo welche Einstellung liegt.'
    },
    {
      title: 'Serverauswahl und Modulübersicht',
      content: 'Bevor du überhaupt in die einzelnen Module einsteigst, beginnt alles mit der Serverauswahl. Du wählst deinen Server aus und landest auf der Modulübersicht – einer zentralen Seite, die dir alle verfügbaren Verwaltungsbereiche auf einen Blick zeigt. Von dort aus navigierst du direkt in das Modul, das du konfigurieren möchtest. Das spart Zeit und verhindert, dass du erst durch mehrere Ebenen klicken musst, um an die richtige Stelle zu kommen.'
    },
    {
      title: 'Was das für die tägliche Verwaltung bedeutet',
      content: 'Die neue Navigation ist kein kosmetisches Update. Sie verändert, wie schnell und angenehm du deinen Server über das Dashboard verwalten kannst. Statt zu suchen, navigierst du gezielt. Statt dich zu fragen, wo eine Einstellung versteckt ist, findest du sie dort, wo du sie erwartest. Und wenn Astra in Zukunft weitere Module bekommt, fügen sie sich nahtlos in die bestehende Struktur ein, ohne dass die Navigation unübersichtlich wird. Genau das war mein Ziel: eine Grundlage schaffen, die auch mit wachsendem Funktionsumfang funktioniert.'
    }
  ],
  highlights: [
    'Modulare Navigation mit klar getrennten Verwaltungsbereichen',
    'Einheitlicher Aufbau aller Module für schnelle Orientierung',
    'Zentrale Serverauswahl und Modulübersicht als Startpunkt',
    'Skalierbare Struktur für zukünftige Erweiterungen'
  ],
  closingSentence: 'Eine gute Navigation fällt nicht auf – sie sorgt einfach dafür, dass du findest, was du suchst. Genau das soll das Astra Dashboard jetzt leisten.'
};
