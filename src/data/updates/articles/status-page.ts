import { UpdateEntry } from '../types';

export const statusPageArticle: UpdateEntry = {
  id: 'status-page',
  title: 'Die Astra Statusseite hat ein neues Design',
  description: 'Die Statusseite wurde komplett überarbeitet. Du siehst jetzt auf einen Blick, ob Bot, Dashboard und Website verfügbar sind – in einem modernen, übersichtlichen Design.',
  category: 'Status',
  illustration: 'status',
  date: '18. Nov 2026',
  tags: ['Status', 'Update'],
  readTime: '3 Min. Lesezeit',
  author: {
    name: 'Astra Developer',
    role: 'Lead Developer'
  },
  detailHeadline: 'Transparenz auf einen Blick.',
  detailIntro: 'Wenn Astra mal nicht erreichbar ist, möchte ich, dass du sofort siehst, woran es liegt. Die bisherige Statusseite war funktional, aber optisch nicht auf dem Niveau, das ich mir für Astra vorstelle. Deshalb habe ich sie komplett neu gestaltet – mit einem klaren, modernen Design, das dir alle relevanten Informationen sofort liefert.',
  sections: [
    {
      title: 'Warum eine neue Statusseite?',
      content: 'Astra besteht mittlerweile aus mehreren Komponenten: dem Bot selbst, dem Dashboard und der Website. Wenn eine dieser Komponenten ein Problem hat, ist es wichtig, dass du das schnell erkennen kannst. Die alte Statusseite hat diese Informationen zwar angezeigt, aber das Design war veraltet und die Darstellung nicht besonders intuitiv. Mit dem Redesign wollte ich eine Seite schaffen, die du öffnest und innerhalb von Sekunden weißt, ob alles läuft oder ob es irgendwo hakt.'
    },
    {
      title: 'Was die Statusseite zeigt',
      content: 'Die neue Statusseite zeigt den aktuellen Zustand der einzelnen Astra-Dienste. Du siehst auf einen Blick, ob der Bot online ist, ob das Dashboard erreichbar ist und ob die Website normal funktioniert. Jeder Dienst hat einen eigenen Statusindikator, der dir sofort signalisiert, ob alles in Ordnung ist. Ich habe die Darstellung bewusst einfach gehalten – keine unnötigen Grafiken oder Animationen, sondern klare Informationen.',
      list: [
        'Statusanzeige für Bot, Dashboard und Website',
        'Farbcodierte Statusindikatoren',
        'Übersichtliche Darstellung aller Dienste',
        'Modernes, dunkles Design passend zur Astra-Website'
      ]
    },
    {
      title: 'Das neue Design',
      content: 'Die Statusseite fügt sich jetzt nahtlos in das Astra-Designsystem ein. Dunkle Oberflächen, die bekannten Purple- und Cyan-Akzente und eine klare Typografie sorgen dafür, dass die Seite professionell wirkt und gleichzeitig gut lesbar ist. Mir war wichtig, dass die Statusseite nicht wie ein Fremdkörper auf der Website wirkt, sondern sich harmonisch in das Gesamtbild einfügt. Die Seite ist natürlich auch auf mobilen Geräten gut nutzbar.'
    },
    {
      title: 'Zuverlässigkeit und Transparenz',
      content: 'Eine Statusseite ist für mich auch ein Zeichen von Transparenz. Ich möchte, dass du jederzeit nachschauen kannst, wie es um Astra steht – ohne erst im Discord nachfragen zu müssen. Wenn es Probleme gibt, siehst du das hier zuerst. Und wenn alles grün ist, kannst du beruhigt weitermachen. Langfristig plane ich, die Statusseite um weitere Details zu ergänzen, aber der aktuelle Stand bietet bereits eine solide Grundlage.'
    }
  ],
  highlights: [
    'Übersichtliche Statusanzeige aller Dienste',
    'Modernes Design im Astra-Stil',
    'Sofort erkennbar, ob alles läuft',
    'Responsive für Desktop und Mobile'
  ],
  closingSentence: 'Transparenz gehört für mich zu einem guten Projekt dazu – die Statusseite ist ein wichtiger Teil davon.'
};
