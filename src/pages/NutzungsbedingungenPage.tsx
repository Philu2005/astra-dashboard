import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';

export const NutzungsbedingungenPage = () => (
  <div className="min-h-screen bg-[#070912] text-white relative overflow-hidden">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
    </div>

    <div className="relative z-10">
      <SharedNavbar activeRoute="/nutzungsbedingungen" />
      <main className="max-w-4xl mx-auto px-6 py-14 sm:py-20">
        <a href="/" className="inline-flex items-center gap-3 rounded-xl border border-layout-divider bg-layout-topbar/70 px-4 py-2.5 hover:bg-layout-hover transition-colors group">
          <div className="relative flex items-center justify-center w-9 h-9 bg-[#4b46c8] rounded-xl shadow-astra-glow border border-[#5f5ad6]/20 overflow-hidden shrink-0 transition-transform group-hover:scale-105">
            <AstraLogo size={32} glow="soft" fill className="scale-[1.18]" alt="Astra" />
          </div>
          <span className="font-semibold tracking-tight text-white">Astra</span>
        </a>

        <section className="mt-8 sm:mt-12 rounded-[1.4rem] border border-layout-divider bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-8 md:p-10 shadow-astra">
          <h1 className="text-[2rem] sm:text-[2.5rem] leading-tight tracking-[-0.02em] font-semibold">Nutzungsbedingungen</h1>
          <p className="mt-2 text-sm text-[#8b93b3]">Stand: Dezember 2026</p>

          <div className="mt-8 space-y-8 text-[#c2c8df] text-[0.95rem] sm:text-[1.05rem] leading-relaxed">

            {/* 1 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">1. Geltungsbereich</h2>
              <p>
                Diese Nutzungsbedingungen gelten für die Nutzung des Discord-Bots „Astra" sowie des zugehörigen Web-Dashboards
                (nachfolgend gemeinsam „Dienst"). Mit der Nutzung des Dienstes erklären Sie sich mit diesen Bedingungen einverstanden.
              </p>
            </div>

            {/* 2 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">2. Anbieter</h2>
              <p>Philipp Lukas Stüve</p>
              <p>Berliner Straße 25</p>
              <p>63477 Maintal</p>
              <p>E-Mail: support@astra-bot</p>
            </div>

            {/* 3 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">3. Leistungsbeschreibung</h2>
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
            </div>

            {/* 4 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">4. Nutzungsvoraussetzungen</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Sie müssen über ein gültiges Discord-Konto verfügen.</li>
                <li>Sie müssen die Nutzungsbedingungen von Discord einhalten.</li>
                <li>Sie müssen das Mindestalter gemäß den Discord-Nutzungsbedingungen (in der Regel 13 Jahre, in Deutschland 16 Jahre) erreicht haben.</li>
                <li>Die Nutzung des Dashboards erfordert eine Anmeldung über Discord OAuth2.</li>
              </ul>
            </div>

            {/* 5 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">5. Pflichten der Nutzer</h2>
              <p>Bei der Nutzung des Dienstes verpflichten Sie sich:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li>Den Dienst nicht für rechtswidrige Zwecke zu verwenden.</li>
                <li>Keine Inhalte zu verbreiten, die gegen geltendes Recht verstoßen (z.&nbsp;B. Hassrede, Gewaltverherrlichung, illegale Inhalte).</li>
                <li>Den Bot und das Dashboard nicht missbräuchlich zu nutzen (z.&nbsp;B. Spam, Flooding, Ausnutzung von Sicherheitslücken).</li>
                <li>Keine automatisierten Zugriffe auf den Dienst durchzuführen, die über die normale Nutzung hinausgehen.</li>
                <li>Die Rechte anderer Nutzer zu respektieren.</li>
                <li>Keine Versuche zu unternehmen, den Dienst zu stören, zu überlasten oder unbefugt auf Systeme zuzugreifen.</li>
              </ul>
            </div>

            {/* 6 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">6. Verfügbarkeit und Wartung</h2>
              <p>
                Wir bemühen uns, den Dienst möglichst unterbrechungsfrei bereitzustellen. Es besteht jedoch kein Anspruch auf eine bestimmte
                Verfügbarkeit. Wartungsarbeiten, Updates und technische Störungen können zu vorübergehenden Einschränkungen führen.
              </p>
              <p className="mt-2">
                Geplante Wartungsarbeiten werden nach Möglichkeit vorab über die Status-Seite oder den Discord-Server angekündigt.
              </p>
            </div>

            {/* 7 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">7. Haftungsbeschränkung</h2>
              <p>
                Der Dienst wird „wie besehen" (as is) und ohne jegliche Gewährleistung bereitgestellt. Wir haften nicht für:
              </p>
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
            </div>

            {/* 8 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">8. Geistiges Eigentum</h2>
              <p>
                Alle Rechte an der Software, dem Design, den Grafiken und den Inhalten des Dienstes liegen beim Anbieter, sofern nicht anders
                gekennzeichnet. Die Nutzung des Dienstes gewährt keine Rechte an geistigem Eigentum über die bestimmungsgemäße Nutzung hinaus.
              </p>
              <p className="mt-2">
                Das Astra-Logo, das Maskottchen und die Markenbezeichnung „Astra" dürfen nicht ohne ausdrückliche Genehmigung verwendet werden.
              </p>
            </div>

            {/* 9 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">9. Sperrung und Ausschluss</h2>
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
            </div>

            {/* 10 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">10. Datenschutz</h2>
              <p>
                Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer{' '}
                <a href="/datenschutz" className="text-[#7de3ff] hover:underline">Datenschutzerklärung</a>.
              </p>
            </div>

            {/* 11 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">11. Änderungen der Nutzungsbedingungen</h2>
              <p>
                Wir behalten uns vor, diese Nutzungsbedingungen jederzeit zu ändern. Wesentliche Änderungen werden über geeignete Kanäle
                (z.&nbsp;B. Discord-Server, Dashboard-Benachrichtigung) mitgeteilt. Die fortgesetzte Nutzung des Dienstes nach Bekanntgabe
                von Änderungen gilt als Zustimmung zu den geänderten Bedingungen.
              </p>
            </div>

            {/* 12 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">12. Kündigung</h2>
              <p>
                Sie können die Nutzung des Dienstes jederzeit beenden, indem Sie den Bot von Ihrem Discord-Server entfernen und/oder Ihr
                Dashboard-Konto nicht mehr verwenden. Eine formelle Kündigung ist nicht erforderlich.
              </p>
              <p className="mt-2">
                Bei Beendigung der Nutzung können Sie die Löschung Ihrer gespeicherten Daten gemäß unserer Datenschutzerklärung beantragen.
              </p>
            </div>

            {/* 13 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">13. Salvatorische Klausel</h2>
              <p>
                Sollten einzelne Bestimmungen dieser Nutzungsbedingungen unwirksam sein oder werden, bleibt die Wirksamkeit der übrigen
                Bestimmungen unberührt. An die Stelle der unwirksamen Bestimmung tritt eine wirksame Regelung, die dem wirtschaftlichen Zweck
                der unwirksamen Bestimmung am nächsten kommt.
              </p>
            </div>

            {/* 14 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">14. Anwendbares Recht</h2>
              <p>
                Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Gerichtsstand ist, soweit gesetzlich
                zulässig, der Sitz des Anbieters.
              </p>
            </div>

            {/* 15 */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">15. Kontakt</h2>
              <p>
                Bei Fragen zu diesen Nutzungsbedingungen wenden Sie sich bitte an:{' '}
                <span className="text-[#7de3ff]">kontakt@astra-bot.example</span>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
);
