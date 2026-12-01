import { UpdateEntry } from '@/types/updates';

export const updatesContent: UpdateEntry[] = [
  {
    id: 'moderation',
    title: 'Moderation unter Kontrolle',
    description: 'Mein Ziel bei der Entwicklung des Moderationssystems war es, dir volle Kontrolle zu geben. Verwalte Verwarnungen und Automod-Regeln übersichtlich an einem Ort.',
    category: 'Moderation',
    illustration: 'moderation',
    date: '15. Nov 2026',
    tags: ['Moderation', 'Features'],
    isFeatured: true,
    detailHeadline: 'Deine Community. Deine Regeln.',
    detailIntro: 'Ich weiß selbst, wie viel Arbeit eine wachsende Community machen kann. Deshalb habe ich Astra so entwickelt, dass er dir den Rücken freihält. Eine gesunde Community braucht klare Leitplanken, und mit den Moderations-Tools von Astra kannst du diese ganz einfach setzen.',
    sections: [
      {
        title: 'Automatisierte Moderation',
        content: 'Mir war es wichtig, dass du nicht jede Nachricht selbst prüfen musst. Das Automod-System lässt sich extrem fein justieren. Du kannst eigene Wort-Filtern erstellen oder den Capslock-Filter nutzen, um die Qualität der Unterhaltungen hochzuhalten. Ich habe das System so flexibel wie möglich gestaltet, damit es exakt zu deinen Server-Regeln passt.'
      },
      {
        title: 'Alles im Blick',
        content: 'Wenn es doch mal zu Problemen kommt, hilft dir das Warnsystem. Ich habe eine Übersicht eingebaut, mit der du Verwarnungen nicht nur aussprechen, sondern auch deren Verlauf nachvollziehen kannst. Das Modlog dokumentiert dabei jedes wichtige Ereignis, damit dein Team immer auf dem gleichen Stand bleibt. Transparenz in der Moderation war mir bei der Entwicklung ein großes Anliegen.'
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
    description: 'Niemand mag Chaos bei Support-Anfragen. Mit dem Ticketsystem schaffst du eine klare Struktur für deine Mitglieder und dein Team.',
    category: 'Ticketsystem',
    illustration: 'tickets',
    date: '10. Nov 2026',
    tags: ['Features'],
    detailHeadline: 'Support ohne Chaos.',
    detailIntro: 'Wenn die ersten Support-Fragen im Chat untergehen, wird es Zeit für ein Ticket-System. Ich habe das System für Astra so entworfen, dass es sowohl für die Nutzer als auch für die Supporter intuitiv bleibt. Guter Support fängt nämlich bei einer sauberen Organisation an.',
    sections: [
      {
        title: 'Einfach eingerichtet',
        content: 'Ich wollte den Einrichtungsprozess so einfach wie möglich halten. Der Ticket-Setup-Wizard führt dich Schritt für Schritt durch die Konfiguration. Du kannst eigene Panels erstellen, über die deine Mitglieder mit nur einem Klick ein Ticket eröffnen können. Das spart Zeit und sorgt dafür, dass Anfragen direkt an der richtigen Stelle landen.'
      },
      {
        title: 'Individuell verwalten',
        content: 'Jeder Server ist anders, deshalb kannst du dein Ticketsystem genau an deine Bedürfnisse anpassen. Über die Ticket-Logs behältst du immer die Übersicht, was gerade passiert ist. Mir war wichtig, dass Astra hier nicht im Weg steht, sondern dich dabei unterstützt, deinen Mitgliedern schnell und professionell zu helfen.'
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
    description: 'Ich liebe es, wenn Aktivität belohnt wird. Das Levelsystem macht Fortschritt in deiner Community sichtbar und motiviert deine Mitglieder.',
    category: 'Community',
    illustration: 'levels',
    date: '05. Nov 2026',
    tags: ['Community', 'Features'],
    detailHeadline: 'Aktivität, die sich lohnt.',
    detailIntro: 'Eine aktive Community lebt von der Beteiligung ihrer Mitglieder. Mit dem Levelsystem wollte ich einen Weg schaffen, diese Aktivität nicht nur zu messen, sondern auch zu feiern. Es macht einfach Spaß zu sehen, wie man selbst und andere im Level aufsteigen.',
    sections: [
      {
        title: 'XP und Level',
        content: 'Das Herzstück sind natürlich die Erfahrungspunkte. Wer schreibt, bekommt XP und steigt im Level auf. Ich habe Ranglisten integriert, damit ein gesunder Wettbewerb entstehen kann. Es ist toll zu sehen, wie Mitglieder sich gegenseitig motivieren, um in der Liste nach oben zu klettern.'
      },
      {
        title: 'Dein persönlicher Rang',
        content: 'Damit jeder seinen eigenen Stil zeigen kann, habe ich verschiedene Rank-Card-Styles eingebaut. Außerdem kannst du Levelrollen als automatische Belohnungen einrichten. Mir war dabei wichtig, dass du als Admin die volle Kontrolle über die Vergabe und die benötigten XP hast.'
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
    description: 'Mit dem Economy-System bekommt dein Server eine ganz neue Tiefe. Jobs, Spiele und Wettbewerb sorgen für langanhaltenden Spaß.',
    category: 'Economy',
    illustration: 'economy',
    date: '01. Nov 2026',
    tags: ['Community', 'Features'],
    detailHeadline: 'Deine Community. Deine Wirtschaft.',
    detailIntro: 'Warum nicht eine eigene kleine Welt auf deinem Discord-Server schaffen? Das Economy-System war eines der komplexesten Features, die ich für Astra entwickelt habe. Es gibt deiner Community eine zusätzliche Dimension, in der Mitglieder interagieren und sich messen können.',
    sections: [
      {
        title: 'Verdiene dein eigenes Guthaben',
        content: 'Über das Jobsystem können Mitglieder virtuelles Geld verdienen. Ich habe darauf geachtet, dass die Balance stimmt – es soll fordernd sein, aber auch motivieren. Die Mitglieder können ihr Guthaben sparen oder in der Community einsetzen.'
      },
      {
        title: 'Spiele und Wettbewerb',
        content: 'Um für Unterhaltung zu sorgen, habe ich Klassiker wie Blackjack, Coinflip und Slots direkt in Astra integriert. Über die Economy-Ranglisten sieht man sofort, wer der erfolgreichste "Geschäftsmann" auf dem Server ist. Diese spielerischen Elemente lockern den Alltag auf dem Server spürbar auf.'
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
    description: 'Ich weiß, wie viel Zeit in die Konfiguration eines Servers fließt. Mit dem Backup-System kannst du deine Arbeit jederzeit sichern.',
    category: 'Backups',
    illustration: 'backups',
    date: '28. Okt 2026',
    tags: ['Moderation', 'Features'],
    detailHeadline: 'Sicherheit beginnt mit Vorbereitung.',
    detailIntro: 'Es gibt nichts Schlimmeres, als eine mühsam aufgebaute Server-Struktur durch einen Fehler zu verlieren. Deshalb war mir das Backup-System für Astra besonders wichtig. Es ist deine Versicherung für den Fall der Fälle.',
    sections: [
      {
        title: 'Backups erstellen und verwalten',
        content: 'Du kannst jederzeit Sicherungen deiner Kanäle, Rollen und Einstellungen erstellen. In der Übersicht behältst du den Überblick über alle vorhandenen Backups. Ich habe das System so gebaut, dass es schnell und zuverlässig im Hintergrund arbeitet.'
      },
      {
        title: 'Flexibel wiederherstellen',
        content: 'Sollte wirklich mal etwas schiefgehen, kannst du Backups einfach wieder einspielen. Du kannst sie sogar exportieren und auf anderen Servern importieren. Und falls eine Wiederherstellung nicht das gewünschte Ergebnis liefert, gibt es eine Undo-Funktion. Sicherheit war noch nie so entspannt.'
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
    description: 'Ich möchte, dass du mehr Zeit für deine Community hast. Astra übernimmt die täglichen Routineaufgaben für dich.',
    category: 'Automation',
    illustration: 'automation',
    date: '20. Okt 2026',
    tags: ['Features', 'Updates'],
    detailHeadline: 'Astra übernimmt die Routine.',
    detailIntro: 'Discord-Server zu verwalten bedeutet oft, immer wieder die gleichen Aufgaben zu erledigen. Genau hier setze ich mit Astras Automatisierungs-Features an. Mein Ziel war es, alles, was sich automatisieren lässt, auch wirklich dem Bot zu überlassen.',
    sections: [
      {
        title: 'Rollen und Serververwaltung',
        content: 'Mit Joinroles bekommen neue Mitglieder sofort ihre Rollen, und ReactionRoles ermöglichen eine interaktive Rollenvergabe durch die Nutzer selbst. Auch das Voice-Setup hilft dir dabei, Sprachkanäle ohne manuellen Aufwand zu organisieren. Ich habe diese Funktionen entwickelt, um dir als Admin den Alltag zu erleichtern.'
      },
      {
        title: 'Immer auf dem Laufenden',
        content: 'Damit deine Community nichts verpasst, kann Astra automatisch Benachrichtigungen für YouTube und Twitch posten. So bleibst du mit deinen Mitgliedern in Kontakt, ohne jedes Mal selbst einen Link teilen zu müssen. Es sind diese kleinen Dinge, die am Ende viel Zeit sparen.'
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
    title: 'Astra Dashboard: Dein Server an einem ort',
    description: 'Die Konfiguration über Commands kann mühsam sein. Über das Dashboard hast du alle Einstellungen visuell im Blick.',
    category: 'Dashboard',
    illustration: 'dashboard',
    date: '15. Okt 2026',
    tags: ['Dashboard', 'Features'],
    detailHeadline: 'Alles im Blick. Alles an einem Ort.',
    detailIntro: 'Commands in Discord sind zwar schnell, aber für komplexe Einstellungen ist eine grafische Oberfläche oft besser. Deshalb habe ich das Astra Dashboard entwickelt. Es ist das Kontrollzentrum für deinen Server, direkt in deinem Browser.',
    sections: [
      {
        title: 'Zentrale Serververwaltung',
        content: 'Nach dem Login kannst du einfach deinen Server auswählen und siehst sofort alle verfügbaren Module. Ich habe viel Wert auf ein sauberes Design gelegt, damit du dich sofort zurechtfindest und nicht in Menüs verläufst.'
      },
      {
        title: 'Übersichtliche Module',
        content: 'Ob Moderation, Tickets oder AutoMod – jedes Feature hat seinen eigenen Platz im Dashboard. Du kannst Einstellungen ändern, Logs einsehen und Statistiken verfolgen. Mein Ziel war es, das Dashboard so mächtig wie möglich zu machen, ohne die Benutzerfreundlichkeit zu opfern.'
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
  },
  {
    id: 'automod-filter',
    title: 'Dein Server, deine Regeln – Automod und individuelle Filter',
    description: 'Schütze deine Community effizient vor Spam und Beleidigungen. Nutze vordefinierte oder erstelle eigene Filterregeln.',
    category: 'Moderation',
    illustration: 'moderation',
    date: '10. Okt 2026',
    tags: ['Moderation', 'Updates'],
    detailHeadline: 'Präzise Filter für eine saubere Community.',
    detailIntro: 'Ein guter Server braucht klare Regeln. Ich habe das Automod-System so flexibel wie möglich gestaltet, damit du genau festlegen kannst, was auf deinem Server erlaubt ist und was nicht.',
    sections: [
      {
        title: 'Intelligente Filterung',
        content: 'Von Capslock-Schutz bis hin zu komplexen Wort-Blacklists – Astra erkennt unerwünschte Inhalte zuverlässig und reagiert sofort nach deinen Vorgaben.'
      }
    ],
    highlights: [
      'Individuelle Blacklists',
      'Capslock-Filter',
      'Echtzeit-Moderation',
      'Anti-Spam Schutz'
    ],
    closingSentence: 'Sicherheit, die man nicht sieht, aber spürt.'
  },
  {
    id: 'notifications',
    title: 'Bleib auf dem Laufenden – YouTube- und Twitch-Benachrichtigungen',
    description: 'Verpasse keinen Stream und kein Video mehr. Astra informiert deine Community automatisch über neuen Content.',
    category: 'Automation',
    illustration: 'automation',
    date: '05. Okt 2026',
    tags: ['Updates', 'Features'],
    detailHeadline: 'Content-Alerts direkt in Discord.',
    detailIntro: 'Synchronisiere deine Social-Media-Präsenz mit deinem Discord-Server. Ich habe dieses Modul entwickelt, damit deine Community immer weiß, wann du live bist oder ein neues Video hochlädst.',
    sections: [
      {
        title: 'Einfache Anbindung',
        content: 'Mit nur wenigen Klicks verknüpfst du deine Kanäle. Astra übernimmt den Rest und postet ansprechend gestaltete Benachrichtigungen in den Kanal deiner Wahl.'
      }
    ],
    highlights: [
      'YouTube Integration',
      'Twitch Live-Alerts',
      'Custom Ping-Rollen',
      'Automatisches Posting'
    ],
    closingSentence: 'Deine Community ist immer nur einen Klick entfernt.'
  }
];
