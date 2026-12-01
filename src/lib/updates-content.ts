import { UpdateEntry } from '@/data/updates/types';

export const updatesContent: UpdateEntry[] = [
  {
    id: 'dashboard-v2',
    title: 'Das neue Astra Dashboard',
    description: 'Ich habe das Astra Dashboard komplett neu gedacht. Eine intuitive Oberfläche, blitzschnelle Ladezeiten und volle Kontrolle über alle Module deines Discord-Servers.',
    category: 'Dashboard',
    illustration: 'dashboard',
    date: '01. Dez 2026',
    tags: ['Dashboard', 'Features', 'Update'],
    isFeatured: true,
    readTime: '5 Min. Lesezeit',
    author: {
      name: 'Astra Developer',
      role: 'Lead Developer'
    },
    detailHeadline: 'Ein neues Level der Serververwaltung.',
    detailIntro: 'Die Arbeit an Astra hört nie auf. Mir war es extrem wichtig, dass die Verwaltung deines Servers nicht nur funktional ist, sondern auch Spaß macht. Mit dem neuen Dashboard-Update habe ich die gesamte Architektur modernisiert und das Design auf ein professionelles Level gehoben.',
    sections: [
      {
        title: 'Warum ein Redesign?',
        content: 'Bisher waren viele Einstellungen über verschachtelte Commands versteckt. Ich wollte eine Lösung, bei der du auf einen Blick siehst, was auf deinem Server passiert. Das neue Design nutzt ein dunkles Farbschema mit Astra Purple und Cyan Akzenten, um eine moderne Entwickler-Atmosphäre zu schaffen. Dabei habe ich besonders auf die Responsivität geachtet, damit du auch von unterwegs schnell eingreifen kannst.',
        list: [
          'Echtzeit-Statistiken auf der Startseite',
          'Modulares System für alle Bot-Funktionen',
          'Vollständige Mobile-Optimierung',
          'Blitzschnelle Synchronisation mit Discord'
        ]
      },
      {
        title: 'Zentrale Modulverwaltung',
        content: 'Jedes Feature von Astra – ob Moderation, Tickets oder Economy – hat nun seinen eigenen, klar strukturierten Bereich. Ich habe viel Zeit in die Usability gesteckt: Schalter reagieren sofort, Validierungen verhindern Fehler und hilfreiche Tooltips erklären jede Option. Mir war wichtig, dass du nicht erst ein Handbuch lesen musst, um Astra zu konfigurieren.'
      },
      {
        title: 'Technik unter der Haube',
        content: 'Nicht nur das Aussehen ist neu. Ich habe das Backend auf FastAPI umgestellt und das Frontend mit React 19 neu aufgebaut. Das Ergebnis ist eine spürbar bessere Performance. Die Ladezeiten haben sich halbiert und die Stabilität der Session-Verwaltung wurde durch ein neues MySQL-basiertes System massiv verbessert.'
      }
    ],
    highlights: [
      'Interaktive Charts für Server-Aktivität',
      'Intuitive Modul-Konfiguration',
      'Verbesserte Performance & Stabilität',
      'Responsive Design für alle Endgeräte',
      'Erweiterte Sicherheits-Features'
    ],
    closingSentence: 'Dein Server verdient die beste Verwaltung – und Astra liefert sie.'
  },
  {
    id: 'moderation',
    title: 'Moderation unter Kontrolle',
    description: 'Mein Ziel bei der Entwicklung des Moderationssystems war es, dir volle Kontrolle zu geben. Verwalte Verwarnungen und Automod-Regeln übersichtlich an einem Ort.',
    category: 'Moderation',
    illustration: 'moderation',
    date: '15. Nov 2026',
    tags: ['Moderation', 'Features'],
    readTime: '4 Min. Lesezeit',
    author: {
      name: 'Astra Developer',
      role: 'Lead Developer'
    },
    detailHeadline: 'Deine Community. Deine Regeln.',
    detailIntro: 'Ich weiß selbst, wie viel Arbeit eine wachsende Community machen kann. Deshalb habe ich Astra so entwickelt, dass er dir den Rücken freihält. Eine gesunde Community braucht klare Leitplanken, und mit den Moderations-Tools von Astra kannst du diese ganz einfach setzen.',
    sections: [
      {
        title: 'Automatisierte Moderation',
        content: 'Mir war es wichtig, dass du nicht jede Nachricht selbst prüfen musst. Das Automod-System lässt sich extrem fein justieren. Du kannst eigene Wort-Filtern erstellen oder den Capslock-Filter nutzen, um die Qualität der Unterhaltungen hochzuhalten. Ich habe das System so flexibel wie möglich gestaltet, damit es exakt zu deinen Server-Regeln passt. Bei der Entwicklung war mein Fokus: Sicherheit ohne den Chat-Fluss zu stören.'
      },
      {
        title: 'Das neue Warnsystem',
        content: 'Wenn es doch mal zu Problemen kommt, hilft dir das Warnsystem. Ich habe eine Übersicht eingebaut, mit der du Verwarnungen nicht nur aussprechen, sondern auch deren Verlauf nachvollziehen kannst. Das Modlog dokumentiert dabei jedes wichtige Ereignis, damit dein Team immer auf dem gleichen Stand bleibt. Transparenz in der Moderation war mir bei der Entwicklung ein großes Anliegen, um Fairness gegenüber den Nutzern zu garantieren.'
      }
    ],
    highlights: [
      'Individuelle Automod-Regeln',
      'Manuelle Wort-Blacklist',
      'Capslock- und Spam-Filter',
      'Detailliertes Modlog',
      'Verwarnungs-Management'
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
    tags: ['Features', 'Automation'],
    readTime: '3 Min. Lesezeit',
    detailHeadline: 'Support ohne Chaos.',
    detailIntro: 'Wenn die ersten Support-Fragen im Chat untergehen, wird es Zeit für ein Ticket-System. Ich habe das System für Astra so entworfen, dass es sowohl für die Nutzer als auch für die Supporter intuitiv bleibt. Guter Support fängt nämlich bei einer sauberen Organisation an.',
    sections: [
      {
        title: 'Einfach eingerichtet',
        content: 'Ich wollte den Einrichtungsprozess so einfach wie möglich halten. Der Ticket-Setup-Wizard führt dich Schritt für Schritt durch die Konfiguration. Du kannst eigene Panels erstellen, über die deine Mitglieder mit nur einem Klick ein Ticket eröffnen können. Das spart Zeit und sorgt dafür, dass Anfragen direkt an der richtigen Stelle landen. Ich habe darauf geachtet, dass die Embeds im Discord professionell aussehen und direkt Vertrauen erwecken.'
      },
      {
        title: 'Individuell verwalten',
        content: 'Jeder Server ist anders, deshalb kannst du dein Ticketsystem genau an deine Bedürfnisse anpassen. Über die Ticket-Logs behältst du immer die Übersicht, was gerade passiert ist. Mir war wichtig, dass Astra hier nicht im Weg steht, sondern dich dabei unterstützt, deinen Mitgliedern schnell und professionell zu helfen. Die Integration von Transkripten hilft dir zudem, erledigte Fälle später nachvollziehen zu können.'
      }
    ],
    highlights: [
      'Interaktiver Setup-Wizard',
      'Individuelle Ticket-Panels',
      'Automatisierte Logs',
      'Team-Zuweisungen',
      'Embed-Vorschau im Dashboard'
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
    readTime: '3 Min. Lesezeit',
    detailHeadline: 'Aktivität, die sich lohnt.',
    detailIntro: 'Eine aktive Community lebt von der Beteiligung ihrer Mitglieder. Mit dem Levelsystem wollte ich einen Weg schaffen, diese Aktivität nicht nur zu messen, sondern auch zu feiern. Es macht einfach Spaß zu sehen, wie man selbst und andere im Level aufsteigen.',
    sections: [
      {
        title: 'XP und Level',
        content: 'Das Herzstück sind natürlich die Erfahrungspunkte. Wer schreibt, bekommt XP und steigt im Level auf. Ich habe Ranglisten integriert, damit ein gesunder Wettbewerb entstehen kann. Es ist toll zu sehen, wie Mitglieder sich gegenseitig motivieren, um in der Liste nach oben zu klettern. Ich habe Algorithmen implementiert, die Spam erkennen, damit das System fair bleibt.'
      },
      {
        title: 'Dein persönlicher Rang',
        content: 'Damit jeder seinen eigenen Stil zeigen kann, habe ich verschiedene Rank-Card-Styles eingebaut. Außerdem kannst du Levelrollen als automatische Belohnungen einrichten. Mir war dabei wichtig, dass du als Admin die volle Kontrolle über die Vergabe und die benötigten XP hast. Du entscheidest, wie schnell man aufsteigt.'
      }
    ],
    highlights: [
      'Spam-resistentes XP-System',
      'Individuelle Rank-Cards',
      'Web-Ranglisten',
      'Automatische Rollenbelohnungen',
      'Custom Level-up Nachrichten'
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
    readTime: '4 Min. Lesezeit',
    detailHeadline: 'Deine Community. Deine Wirtschaft.',
    detailIntro: 'Warum nicht eine eigene kleine Welt auf deinem Discord-Server schaffen? Das Economy-System war eines der komplexesten Features, die ich für Astra entwickelt habe. Es gibt deiner Community eine zusätzliche Dimension, in der Mitglieder interagieren und sich messen können.',
    sections: [
      {
        title: 'Verdiene dein eigenes Guthaben',
        content: 'Über das Jobsystem können Mitglieder virtuelles Geld verdienen. Ich habe darauf geachtet, dass die Balance stimmt – es soll fordernd sein, aber auch motivieren. Die Mitglieder können ihr Guthaben sparen oder in der Community einsetzen. Mir war wichtig, dass die Jobs abwechslungsreich sind und den Serveralltag bereichern.'
      },
      {
        title: 'Spiele und Wettbewerb',
        content: 'Um für Unterhaltung zu sorgen, habe ich Klassiker wie Blackjack, Coinflip und Slots direkt in Astra integriert. Über die Economy-Ranglisten sieht man sofort, wer der erfolgreichste "Geschäftsmann" auf dem Server ist. Diese spielerischen Elemente lockern den Alltag auf dem Server spürbar auf und fördern die Interaktion untereinander.'
      }
    ],
    highlights: [
      'Umfangreiches Jobsystem',
      'Glücksspiele (Blackjack, Slots)',
      'Server-Ranglisten',
      'Bank- und Sparsystem',
      'Shop-Integration vorbereitet'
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
    readTime: '3 Min. Lesezeit',
    detailHeadline: 'Sicherheit beginnt mit Vorbereitung.',
    detailIntro: 'Es gibt nichts Schlimmeres, als eine mühsam aufgebaute Server-Struktur durch einen Fehler zu verlieren. Deshalb war mir das Backup-System für Astra besonders wichtig. Es ist deine Versicherung für den Fall der Fälle.',
    sections: [
      {
        title: 'Backups erstellen und verwalten',
        content: 'Du kannst jederzeit Sicherungen deiner Kanäle, Rollen und Einstellungen erstellen. In der Übersicht behältst du den Überblick über alle vorhandenen Backups. Ich habe das System so gebaut, dass es schnell und zuverlässig im Hintergrund arbeitet, ohne die Bot-Performance zu beeinträchtigen.'
      },
      {
        title: 'Flexibel wiederherstellen',
        content: 'Sollte wirklich mal etwas schiefgehen, kannst du Backups einfach wieder einspielen. Du kannst sie sogar exportieren und auf anderen Servern importieren. Und falls eine Wiederherstellung nicht das gewünschte Ergebnis liefert, gibt es eine Undo-Funktion. Sicherheit war noch nie so entspannt. Mein Ziel war es, dir die Angst vor großen Änderungen zu nehmen.'
      }
    ],
    highlights: [
      'Ein-Klick-Sicherungen',
      'Undo-Funktion für Restores',
      'Import/Export von Strukturen',
      'Sicherung von Rollen & Kanälen',
      'Zeitstempel-basierte Verwaltung'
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
    readTime: '3 Min. Lesezeit',
    detailHeadline: 'Astra übernimmt die Routine.',
    detailIntro: 'Discord-Server zu verwalten bedeutet oft, immer wieder die gleichen Aufgaben zu erledigen. Genau hier setze ich mit Astras Automatisierungs-Features an. Mein Ziel war es, alles, was sich automatisieren lässt, auch wirklich dem Bot zu überlassen.',
    sections: [
      {
        title: 'Rollen und Serververwaltung',
        content: 'Mit Joinroles bekommen neue Mitglieder sofort ihre Rollen, und ReactionRoles ermöglichen eine interaktive Rollenvergabe durch die Nutzer selbst. Auch das Voice-Setup hilft dir dabei, Sprachkanäle ohne manuellen Aufwand zu organisieren. Ich habe diese Funktionen entwickelt, um dir als Admin den Alltag zu erleichtern und den Einstieg für neue Nutzer so reibungslos wie möglich zu gestalten.'
      },
      {
        title: 'Immer auf dem Laufenden',
        content: 'Damit deine Community nichts verpasst, kann Astra automatisch Benachrichtigungen für YouTube und Twitch posten. So bleibst du mit deinen Mitgliedern in Kontakt, ohne jedes Mal selbst einen Link teilen zu müssen. Es sind diese kleinen Dinge, die am Ende viel Zeit sparen und die Aktivität auf dem Server hochhalten.'
      }
    ],
    highlights: [
      'Automatisierte Join-Rollen',
      'Interaktive Reaktionsrollen',
      'YouTube & Twitch Alerts',
      'Willkommens-System',
      'Temporäre Sprachkanäle'
    ],
    closingSentence: 'Mehr Zeit für deine Community, weniger manuelle Routine.'
  }
];
