import { UpdateEntry } from '@/types/updates';

export const updatesContent: UpdateEntry[] = [
  {
    id: 'moderation-feature',
    title: 'Astra Moderation – Mehr Kontrolle über deinen Server',
    description: 'Schütze deine Community mit automatisierten Moderationsregeln, einem durchdachten Warnsystem und detaillierten Mod-Logs. Astra bietet dir die Werkzeuge, die du für eine sichere Umgebung benötigst.',
    category: 'Moderation',
    illustration: 'moderation',
    isFeatured: true,
    content: 'Das Astra Moderations-System umfasst Funktionen wie Capslock-Filter, Wort-Blacklists und eine vollständige Moderationsverwaltung direkt in deinem Dashboard.'
  },
  {
    id: 'tickets-feature',
    title: 'Support leicht gemacht – Das integrierte Ticketsystem',
    description: 'Optimiere deinen Support mit unserem Ticket-Setup-Wizard. Erstelle Panels, konfiguriere automatische Logs und behalte den Überblick über alle Anfragen.',
    category: 'Features',
    illustration: 'tickets',
  },
  {
    id: 'levels-feature',
    title: 'Aktivität zahlt sich aus – XP, Level und Ranglisten',
    description: 'Belohne aktive Mitglieder mit unserem XP-System. Mit Level-Karten, automatischen Rollenbelohnungen und globalen Ranglisten stärkst du das Engagement deiner Community.',
    category: 'Community',
    illustration: 'levels',
  },
  {
    id: 'economy-feature',
    title: 'Mehr als nur Moderation – Das Astra Economy-System',
    description: 'Bring Spaß auf deinen Server mit einem vollständigen Economy-System. Von Jobs über Blackjack bis hin zu Slots – Astra bietet vielfältige Möglichkeiten zur Interaktion.',
    category: 'Features',
    illustration: 'economy',
  },
  {
    id: 'backup-feature',
    title: 'Sicherheit und Wiederherstellung – Das Backup-System',
    description: 'Sichere deine Serverkonfiguration mit unserem Backup-System. Erstelle Backups, stelle sie bei Bedarf wieder her oder exportiere sie für maximale Sicherheit.',
    category: 'Dashboard',
    illustration: 'backups',
  },
  {
    id: 'notifications-feature',
    title: 'Bleib auf dem Laufenden – YouTube- und Twitch-Benachrichtigungen',
    description: 'Verpasse keinen Stream und kein Video mehr. Astra informiert deine Community automatisch, sobald du auf YouTube oder Twitch live gehst.',
    category: 'Features',
    illustration: 'notifications',
  }
];
