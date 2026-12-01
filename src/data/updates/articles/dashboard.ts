import { UpdateEntry } from '../types';

export const dashboardArticle: UpdateEntry = {
  id: 'dashboard-v2',
  title: 'Das neue Astra Dashboard',
  description: 'Ich habe das Astra Dashboard grundlegend weiterentwickelt. Mein Ziel war es, die Verwaltung der verschiedenen Astra-Funktionen übersichtlicher zu gestalten und eine moderne Oberfläche zu schaffen, auf der sich Serveradministratoren schnell zurechtfinden. Und das ist erst der Anfang – weitere Module, Funktionen und Verbesserungen werden folgen.',
  category: 'Dashboard',
  illustration: 'dashboard',
  date: '01. Dez 2026',
  tags: ['Dashboard', 'Update', 'Features'],
  isFeatured: true,
  readTime: '6 Min. Lesezeit',
  author: {
    name: 'Astra Developer',
    role: 'Lead Developer'
  },
  detailHeadline: 'Die Verwaltung deines Discord-Servers. Neu gedacht.',
  detailIntro: 'Lange Zeit war die Konfiguration von Astra ausschließlich über Discord-Commands möglich. Das funktioniert, aber ab einem gewissen Punkt wird es unübersichtlich. Ich wollte eine Lösung, bei der du alle wichtigen Einstellungen auf einen Blick siehst und schnell anpassen kannst – ohne erst den richtigen Befehl nachschlagen zu müssen. Genau dafür habe ich das Astra Dashboard von Grund auf neu entwickelt.',
  sections: [
    {
      title: 'Warum ein komplett neues Dashboard?',
      content: 'Die bisherige Verwaltung über Commands hatte ihre Grenzen. Komplexere Einstellungen wie AutoMod-Regeln oder Ticket-Panels waren umständlich zu konfigurieren, und einen schnellen Überblick über den aktuellen Zustand aller Module gab es nicht. Mir war wichtig, dass das neue Dashboard nicht einfach nur eine Web-Oberfläche für bestehende Commands wird, sondern ein eigenständiges Werkzeug, das die Serververwaltung tatsächlich einfacher macht. Deshalb habe ich mich für einen kompletten Neuaufbau entschieden – mit React und einem modernen, dunklen Design, das sich nahtlos in die Astra-Welt einfügt.'
    },
    {
      title: 'Serverauswahl und Übersicht',
      content: 'Nach dem Login siehst du direkt alle Server, auf denen Astra aktiv ist. Die Serverauswahl zeigt dir auf einen Blick, welche Server du verwalten kannst. Sobald du einen Server auswählst, landest du auf der Server-Übersicht, die dir die wichtigsten Informationen zusammenfasst. Von dort aus erreichst du über die modulbasierte Navigation alle Verwaltungsbereiche.'
    },
    {
      title: 'Moderationsverwaltung',
      content: 'Einer der umfangreichsten Bereiche im neuen Dashboard ist die Moderation. Ich habe hier besonders viel Zeit investiert, weil eine gute Moderation das Rückgrat jeder Community ist. Im Dashboard kannst du die AutoMod-Konfiguration direkt bearbeiten – Wortfilter anlegen, Spam-Erkennung einstellen und festlegen, wie Astra auf Regelverstöße reagieren soll. Die Warnungsverwaltung gibt dir eine Übersicht über alle ausgesprochenen Verwarnungen, und im Modlog siehst du chronologisch, welche Moderationsaktionen auf deinem Server stattgefunden haben. Das macht die Arbeit im Moderationsteam deutlich transparenter.',
      list: [
        'AutoMod-Regeln direkt im Browser konfigurieren',
        'Wortfilter und Spam-Erkennung verwalten',
        'Verwarnungen einsehen und nachverfolgen',
        'Modlog mit chronologischer Übersicht aller Aktionen'
      ]
    },
    {
      title: 'Ticketverwaltung',
      content: 'Das Ticketsystem lässt sich jetzt ebenfalls komplett über das Dashboard steuern. Du kannst Ticket-Panels erstellen und konfigurieren, offene Tickets einsehen und die Ticket-Logs durchsuchen. Mir war dabei wichtig, dass du nicht mehr zwischen Discord und einer externen Oberfläche hin- und herspringen musst. Die gesamte Konfiguration – von der Panel-Erstellung bis zur Einsicht in abgeschlossene Tickets – passiert an einem Ort.',
      list: [
        'Ticket-Panels erstellen und bearbeiten',
        'Offene Tickets im Überblick',
        'Ticket-Logs durchsuchen',
        'Konfiguration der Ticket-Einstellungen'
      ]
    },
    {
      title: 'Moderne Oberfläche und Bedienung',
      content: 'Beim Design habe ich mich bewusst für ein dunkles Farbschema mit den Astra-Akzentfarben Purple und Cyan entschieden. Die Formulare und Auswahlmenüs sind modern gestaltet und reagieren sofort auf Eingaben. Validierungen verhindern Fehleingaben, bevor sie gespeichert werden. Die gesamte Oberfläche ist responsiv aufgebaut, sodass du auch von unterwegs auf dem Smartphone schnell eine Einstellung anpassen kannst.'
    },
    {
      title: 'Wie es weitergeht',
      content: 'Das ist allerdings erst der Anfang. Ich arbeite kontinuierlich an weiteren Modulen, Verbesserungen und neuen Möglichkeiten, damit sich immer mehr Bereiche deines Servers bequem über das Dashboard verwalten lassen. Geplant sind unter anderem Verwaltungsoberflächen für das Levelsystem, das Economy-System und die Serverautomatisierung. Auch detaillierte Statistiken und eine erweiterte Rechteverwaltung stehen auf meiner Liste. Aber ich möchte lieber Schritt für Schritt solide Funktionen liefern, als alles auf einmal halbfertig zu veröffentlichen.'
    }
  ],
  highlights: [
    'Zentrale Serverauswahl und Übersicht',
    'Modulbasierte Navigation',
    'AutoMod-Konfiguration im Browser',
    'Warnungsverwaltung und Modlog',
    'Komplette Ticketverwaltung',
    'Responsive Design für alle Geräte',
    'Moderne Formulare mit Validierung',
    'Aktive Weiterentwicklung geplant'
  ],
  closingSentence: 'Das Dashboard soll dir die Verwaltung so einfach wie möglich machen – und mit jedem Update wird es ein Stück besser.'
};
