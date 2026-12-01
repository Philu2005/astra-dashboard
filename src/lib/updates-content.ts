import { UpdateEntry } from '@/types/updates';

export const updatesContent: UpdateEntry[] = [
  {
    id: 'moderation',
    title: 'Moderation unter Kontrolle',
    description: 'Schütze deine Community mit einem vielseitigen Moderationssystem. Verwalte Verwarnungen, Automod-Regeln, individuelle Filter und Modlogs zentral.',
    category: 'Moderation',
    illustration: 'moderation',
    isFeatured: true,
    detailHeadline: 'Deine Community. Deine Regeln.',
    detailIntro: 'Eine gesunde Community braucht klare Regeln und zuverlässige Moderation. Astra bietet dir verschiedene Werkzeuge, mit denen du deinen Server übersichtlich verwalten und unerwünschtes Verhalten kontrollieren kannst.',
    sections: [
      {
        title: 'Automatisierte Moderation',
        content: 'Mit dem Automod-System kannst du Moderationsregeln individuell konfigurieren. Ergänze eigene Regeln, verwalte den Capslock-Filter und nutze die Wort-Blacklist.'
      },
      {
        title: 'Alles im Blick',
        content: 'Über das Warnsystem kannst du Verwarnungen verwalten und nachvollziehen. Das Modlog hilft dir dabei, Moderationsereignisse zu dokumentieren.'
      }
    ],
    highlights: [
      'Individuelle Automod-Regeln',
      'Capslock-Filter',
      'Wort-Blacklist',
      'Verwarnungen und Warnübersicht',
      'Modlog'
    ],
    closingSentence: 'Behalte die Kontrolle, ohne deine Community aus den Augen zu verlieren.'
  },
  {
    id: 'ticketsystem',
    title: 'Support, der organisiert bleibt',
    description: 'Organisiere Support-Anfragen mit einem integrierten Ticketsystem. Erstelle Panels, konfiguriere Einstellungen und behalte den Überblick über deine Support-Struktur.',
    category: 'Ticketsystem',
    illustration: 'tickets',
    detailHeadline: 'Support ohne Chaos.',
    detailIntro: 'Wenn eine Community wächst, wird guter Support immer wichtiger. Mit Astras Ticketsystem kannst du eine strukturierte Anlaufstelle für deine Mitglieder schaffen.',
    sections: [
      {
        title: 'Einfach eingerichtet',
        content: 'Der Ticket-Setup-Wizard unterstützt dich bei der Einrichtung. Über Ticket-Panels können Mitglieder ihre Support-Anfragen starten.'
      },
      {
        title: 'Individuell verwalten',
        content: 'Konfiguriere dein Ticketsystem und verwalte bestehende Panels. Über die Ticket-Logs behältst du die Übersicht über die eingerichtete Support-Struktur.'
      }
    ],
    highlights: [
      'Ticket-Setup-Wizard',
      'Ticket-Panels',
      'Panel-Verwaltung',
      'Ticket-Konfiguration',
      'Ticket-Logs'
    ],
    closingSentence: 'Guter Support beginnt mit einer guten Organisation.'
  },
  {
    id: 'community-levels',
    title: 'Jede Nachricht bringt dich weiter',
    description: 'Motiviere deine Mitglieder mit XP, Leveln und individuellen Rank-Cards. Belohne Aktivität mit Levelrollen und verfolge den Fortschritt in Ranglisten.',
    category: 'Community',
    illustration: 'levels',
    detailHeadline: 'Aktivität, die sich lohnt.',
    detailIntro: 'Eine aktive Community lebt von ihren Mitgliedern. Mit dem Astra-Levelsystem wird die Beteiligung sichtbar und Fortschritt zu einem Teil des Community-Erlebnisses.',
    sections: [
      {
        title: 'XP und Level',
        content: 'Mitglieder sammeln XP und steigen dadurch im Level auf. Über Ranglisten lässt sich der Fortschritt innerhalb der Community verfolgen.'
      },
      {
        title: 'Dein persönlicher Rang',
        content: 'Mit verschiedenen Rank-Card-Styles lässt sich die Darstellung des eigenen Levels gestalten. Zusätzlich können Levelrollen als Belohnung eingerichtet werden.'
      }
    ],
    highlights: [
      'XP- und Levelsystem',
      'Individuelle Rank-Card-Styles',
      'Ranglisten',
      'Automatische Levelrollen',
      'XP-Boosts',
      'Individuelle Levelup-Nachrichten'
    ],
    closingSentence: 'Mach aus Aktivität echten Fortschritt.'
  },
  {
    id: 'economy',
    title: 'Eine eigene Wirtschaft für deine Community',
    description: 'Schaffe eine virtuelle Wirtschaft mit Jobs, Kontoständen, Ranglisten und abwechslungsreichen Casino- und Minigames.',
    category: 'Economy',
    illustration: 'economy',
    detailHeadline: 'Deine Community. Deine Wirtschaft.',
    detailIntro: 'Mit dem Economy-System bekommt deine Community eine eigene virtuelle Wirtschaft. Mitglieder können Geld verdienen, sparen, spielen und sich miteinander messen.',
    sections: [
      {
        title: 'Verdiene dein eigenes Guthaben',
        content: 'Mit dem Jobsystem können Mitglieder verschiedene Tätigkeiten ausführen und dafür virtuelle Belohnungen erhalten.'
      },
      {
        title: 'Spiele und Wettbewerb',
        content: 'Blackjack, Coinflip und Slots sorgen für zusätzliche Unterhaltung. Über Economy-Ranglisten können Mitglieder ihren Kontostand miteinander vergleichen.'
      }
    ],
    highlights: [
      'Kontostände',
      'Jobsystem',
      'Ein- und Auszahlungen',
      'Blackjack',
      'Coinflip',
      'Slots',
      'Economy-Ranglisten'
    ],
    closingSentence: 'Eine zusätzliche Dimension für deine Community.'
  },
  {
    id: 'backups',
    title: 'Dein Server. Deine Sicherheit.',
    description: 'Sichere deine Serverkonfiguration und behalte die Kontrolle über deine Backups. Erstellen, wiederherstellen, exportieren und importieren.',
    category: 'Backups',
    illustration: 'backups',
    detailHeadline: 'Sicherheit beginnt mit Vorbereitung.',
    detailIntro: 'Eine Serverkonfiguration aufzubauen kostet Zeit. Das Backup-System von Astra bietet dir Werkzeuge, um wichtige Serverkonfigurationen zu sichern und bei Bedarf wiederherzustellen.',
    sections: [
      {
        title: 'Backups erstellen und verwalten',
        content: 'Erstelle Backups und behalte mit der Backup-Übersicht deine vorhandenen Sicherungen im Blick.'
      },
      {
        title: 'Flexibel wiederherstellen',
        content: 'Lade gespeicherte Backups, exportiere sie oder importiere vorhandene Sicherungen. Mit der Undo-Funktion kannst du die letzte Wiederherstellung rückgängig machen.'
      }
    ],
    highlights: [
      'Backups erstellen',
      'Backup-Übersicht',
      'Wiederherstellung',
      'Letztes Restore rückgängig machen',
      'Backup-Status',
      'Import und Export',
      'Backups löschen'
    ],
    closingSentence: 'Damit du im entscheidenden Moment vorbereitet bist.'
  },
  {
    id: 'automation',
    title: 'Weniger Handarbeit. Mehr Automatisierung.',
    description: 'Automatisiere wiederkehrende Serveraufgaben mit Joinroles, ReactionRoles, Voice-Setup und automatischen YouTube- und Twitch-Benachrichtigungen.',
    category: 'Automation',
    illustration: 'automation',
    detailHeadline: 'Astra übernimmt die Routine.',
    detailIntro: 'Viele Aufgaben auf einem Discord-Server wiederholen sich täglich. Astra stellt verschiedene Werkzeuge bereit, mit denen du Abläufe vereinfachen und deine Community besser organisieren kannst.',
    sections: [
      {
        title: 'Rollen und Serververwaltung',
        content: 'Mit Joinrole und Botrole lassen sich Rollen für Mitglieder und Bots verwalten. ReactionRoles ermöglichen eine interaktive Rollenvergabe. Das Voice-Setup unterstützt bei der Einrichtung von Sprachkanälen.'
      },
      {
        title: 'Immer auf dem Laufenden',
        content: 'Mit YouTube- und Twitch-Benachrichtigungen kann deine Community über neue Videos und Livestreams informiert werden.'
      }
    ],
    highlights: [
      'Joinrole',
      'Botrole',
      'ReactionRoles',
      'Voice-Setup',
      'YouTube-Benachrichtigungen',
      'Twitch-Benachrichtigungen',
      'Willkommens- und Abschiedsnachrichten'
    ],
    closingSentence: 'Mehr Zeit für deine Community, weniger manuelle Routine.'
  },
  {
    id: 'dashboard',
    title: 'Astra Dashboard: Dein Server an einem Ort',
    description: 'Verwalte deine Astra-Serverfunktionen über eine zentrale Weboberfläche. Greife auf Moderation, Tickets und weitere Servereinstellungen zu.',
    category: 'Dashboard',
    illustration: 'dashboard',
    detailHeadline: 'Alles im Blick. Alles an einem Ort.',
    detailIntro: 'Das Astra Dashboard ergänzt den Discord-Bot um eine zentrale Verwaltungsoberfläche. Statt jede Einstellung ausschließlich über Commands zu verwalten, kannst du unterstützte Funktionen bequem über eine grafische Oberfläche konfigurieren.',
    sections: [
      {
        title: 'Zentrale Serververwaltung',
        content: 'Wähle deinen Discord-Server und greife auf die dafür verfügbaren Verwaltungsbereiche zu.'
      },
      {
        title: 'Übersichtliche Module',
        content: 'Die Dashboard-Module bündeln die vorhandenen Funktionen, beispielsweise Moderation, AutoMod, Verwarnungen, Modlog und Ticketverwaltung.'
      }
    ],
    highlights: [
      'Zentrale Serverauswahl',
      'Grafische Konfiguration',
      'Moderationsverwaltung',
      'AutoMod-Einstellungen',
      'Warnübersicht und Modlog',
      'Ticketverwaltung'
    ],
    closingSentence: 'Die Verwaltung deines Servers – übersichtlich und zentral.'
  }
];
