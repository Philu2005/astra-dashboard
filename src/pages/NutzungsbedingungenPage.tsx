import { ArrowLeft } from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';
import { LandingFooter } from '@/components/landing/LandingFooter';
import type { ReactNode } from 'react';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="rounded-2xl border border-[#1c2038] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-8">
    <h2 className="text-lg font-semibold text-white mb-3">{title}</h2>
    <div className="text-[#c2c8df] text-[0.95rem] sm:text-[1.02rem] leading-relaxed">{children}</div>
  </div>
);

export const NutzungsbedingungenPage = () => (
  <div className="min-h-screen bg-[#070912] text-white relative overflow-hidden">
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(75,70,200,0.18)_0%,transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(125,227,255,0.06)_0%,transparent_50%)]" />
    </div>

    <div className="relative z-10">
      <SharedNavbar activeRoute="/nutzungsbedingungen" />
      <main className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-[#9ca4c0] hover:text-white transition-colors mb-8 group">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Zurück zur Startseite
        </a>

        <div className="flex items-center gap-4 mb-10">
          <div className="relative flex items-center justify-center w-12 h-12 bg-[#4b46c8] rounded-2xl shadow-lg border border-[#5f5ad6]/20 overflow-hidden shrink-0">
            <AstraLogo size={40} glow="soft" fill className="scale-[1.18]" alt="Astra" />
          </div>
          <div>
            <h1 className="text-[2rem] sm:text-[2.5rem] leading-tight tracking-[-0.02em] font-bold">Nutzungsbedingungen</h1>
            <p className="text-sm text-[#8b93b3]">Stand: Dezember 2026</p>
          </div>
        </div>

        <div className="space-y-6">
          <Section title="1. Geltungsbereich">
            <p>
              Diese Nutzungsbedingungen gelten für die Nutzung des Discord-Bots „Astra" sowie des zugehörigen Web-Dashboards
              (nachfolgend gemeinsam „Dienst"). Mit der Nutzung des Dienstes erklären Sie sich mit diesen Bedingungen einverstanden.
            </p>
          </Section>

          <Section title="2. Anbieter">
            <p>Philipp Lukas Stüve</p>
            <p>Berliner Straße 25</p>
            <p>63477 Maintal</p>
            <p>E-Mail: support@astra-bot</p>
          </Section>

          <Section title="3. Leistungsbeschreibung">
            <p>
              Astra ist ein modularer, deutschsprachiger Discord-Bot, der verschiedene Funktionen zur Server-Verwaltung und Community-Moderation
              bereitstellt. Dazu gehören unter anderem:
            </p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Ticket-System für strukturierten Support</li>
              <li>Automatische Moderation (Automod) mit konfigurierbaren Regeln</li>
              <li>Moderationsprotokoll (Modlog)</li>
              <li>Reaction Roles zur automatischen Rollenvergabe</li>
              <li>XP- und Levelsystem</li>
              <li>Automatische Rollenvergabe bei Serverbeitritt (Joinroles)</li>
              <li>Web-Dashboard zur komfortablen Konfiguration</li>
            </ul>
            <p className="mt-3">
              Der Dienst wird kostenlos und ohne Gewinnerzielungsabsicht bereitgestellt. Ein Anspruch auf ständige Verfügbarkeit besteht nicht.
            </p>
          </Section>

          <Section title="4. Nutzungsvoraussetzungen">
            <ul className="list-disc list-inside space-y-1">
              <li>Sie müssen über ein gültiges Discord-Konto verfügen.</li>
              <li>Sie müssen die Nutzungsbedingungen von Discord einhalten.</li>
              <li>Sie müssen das Mindestalter gemäß den Discord-Nutzungsbedingungen (in der Regel 13 Jahre, in Deutschland 16 Jahre) erreicht haben.</li>
              <li>Die Nutzung des Dashboards erfordert eine Anmeldung über Discord OAuth2.</li>
            </ul>
          </Section>

          <Section title="5. Pflichten der Nutzer">
            <p>Bei der Nutzung des Dienstes verpflichten Sie sich:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Den Dienst nicht für rechtswidrige Zwecke zu verwenden.</li>
              <li>Keine Inhalte zu verbreiten, die gegen geltendes Recht verstoßen (z.&nbsp;B. Hassrede, Gewaltverherrlichung, illegale Inhalte).</li>
              <li>Den Bot und das Dashboard nicht missbräuchlich zu nutzen (z.&nbsp;B. Spam, Flooding, Ausnutzung von Sicherheitslücken).</li>
              <li>Keine automatisierten Zugriffe auf den Dienst durchzuführen, die über die normale Nutzung hinausgehen.</li>
              <li>Die Rechte anderer Nutzer zu respektieren.</li>
              <li>Keine Versuche zu unternehmen, den Dienst zu stören, zu überlasten oder unbefugt auf Systeme zuzugreifen.</li>
            </ul>
          </Section>

          <Section title="6. Verfügbarkeit und Wartung">
            <p>
              Wir bemühen uns, den Dienst möglichst unterbrechungsfrei bereitzustellen. Es besteht jedoch kein Anspruch auf eine bestimmte
              Verfügbarkeit. Wartungsarbeiten, Updates und technische Störungen können zu vorübergehenden Einschränkungen führen.
            </p>
            <p className="mt-3">
              Geplante Wartungsarbeiten werden nach Möglichkeit vorab über die Status-Seite oder den Discord-Server angekündigt.
            </p>
          </Section>

          <Section title="7. Haftungsbeschränkung">
            <p>Der Dienst wird „wie besehen" (as is) und ohne jegliche Gewährleistung bereitgestellt. Wir haften nicht für:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Datenverluste, die durch die Nutzung des Dienstes entstehen.</li>
              <li>Schäden, die durch Ausfälle oder Fehlfunktionen des Dienstes verursacht werden.</li>
              <li>Handlungen Dritter (z.&nbsp;B. Discord-Ausfälle, API-Änderungen).</li>
              <li>Inhalte, die von Nutzern über den Bot oder das Dashboard erstellt werden.</li>
            </ul>
            <p className="mt-3">
              Die Haftung für Vorsatz und grobe Fahrlässigkeit bleibt unberührt. Im Übrigen ist die Haftung – soweit gesetzlich zulässig –
              ausgeschlossen.
            </p>
          </Section>

          <Section title="8. Geistiges Eigentum">
            <p>
              Alle Rechte an der Software, dem Design, den Grafiken und den Inhalten des Dienstes liegen beim Anbieter, sofern nicht anders
              gekennzeichnet. Die Nutzung des Dienstes gewährt keine Rechte an geistigem Eigentum über die bestimmungsgemäße Nutzung hinaus.
            </p>
            <p className="mt-3">
              Das Astra-Logo, das Maskottchen und die Markenbezeichnung „Astra" dürfen nicht ohne ausdrückliche Genehmigung verwendet werden.
            </p>
          </Section>

          <Section title="9. Sperrung und Ausschluss">
            <p>
              Wir behalten uns das Recht vor, Nutzer bei Verstoß gegen diese Nutzungsbedingungen vorübergehend oder dauerhaft von der Nutzung
              des Dienstes auszuschließen. Dies umfasst insbesondere:
            </p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Missbrauch des Bots oder Dashboards.</li>
              <li>Verstoß gegen die Discord-Nutzungsbedingungen.</li>
              <li>Verbreitung rechtswidriger Inhalte.</li>
              <li>Versuche, die Sicherheit des Dienstes zu kompromittieren.</li>
            </ul>
          </Section>

          <Section title="10. Datenschutz">
            <p>
              Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer{' '}
              <a href="/datenschutz" className="text-[#7de3ff] hover:underline">Datenschutzerklärung</a>.
            </p>
          </Section>

          <Section title="11. Änderungen der Nutzungsbedingungen">
            <p>
              Wir behalten uns vor, diese Nutzungsbedingungen jederzeit zu ändern. Wesentliche Änderungen werden über geeignete Kanäle
              (z.&nbsp;B. Discord-Server, Dashboard-Benachrichtigung) mitgeteilt. Die fortgesetzte Nutzung des Dienstes nach Bekanntgabe
              von Änderungen gilt als Zustimmung zu den geänderten Bedingungen.
            </p>
          </Section>

          <Section title="12. Kündigung">
            <p>
              Sie können die Nutzung des Dienstes jederzeit beenden, indem Sie den Bot von Ihrem Discord-Server entfernen und/oder Ihr
              Dashboard-Konto nicht mehr verwenden. Eine formelle Kündigung ist nicht erforderlich.
            </p>
            <p className="mt-3">
              Bei Beendigung der Nutzung können Sie die Löschung Ihrer gespeicherten Daten gemäß unserer Datenschutzerklärung beantragen.
            </p>
          </Section>

          <Section title="13. Salvatorische Klausel">
            <p>
              Sollten einzelne Bestimmungen dieser Nutzungsbedingungen unwirksam sein oder werden, bleibt die Wirksamkeit der übrigen
              Bestimmungen unberührt. An die Stelle der unwirksamen Bestimmung tritt eine wirksame Regelung, die dem wirtschaftlichen Zweck
              der unwirksamen Bestimmung am nächsten kommt.
            </p>
          </Section>

          <Section title="14. Anwendbares Recht">
            <p>
              Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Gerichtsstand ist, soweit gesetzlich
              zulässig, der Sitz des Anbieters.
            </p>
          </Section>

          <Section title="15. Kontakt">
            <p>
              Bei Fragen zu diesen Nutzungsbedingungen wenden Sie sich bitte an:{' '}
              <span className="text-[#7de3ff]">support@astra-bot</span>
            </p>
          </Section>
        </div>

        <div className="mt-16">
          <LandingFooter />
        </div>
      </main>
    </div>
  </div>
);
