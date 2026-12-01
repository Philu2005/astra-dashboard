import { ArrowLeft } from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';
import { LandingFooter } from '@/components/landing/LandingFooter';

export const DatenschutzPage = () => (
  <div className="min-h-screen bg-[#070912] text-white relative overflow-hidden">
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(75,70,200,0.18)_0%,transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(125,227,255,0.06)_0%,transparent_50%)]" />
    </div>

    <div className="relative z-10">
      <SharedNavbar activeRoute="/datenschutz" />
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
            <h1 className="text-[2rem] sm:text-[2.5rem] leading-tight tracking-[-0.02em] font-bold">Datenschutzerklärung</h1>
            <p className="text-sm text-[#8b93b3]">Stand: Dezember 2026</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1c2038] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-8 lg:p-10">
          <div className="text-[#c2c8df] text-[0.95rem] sm:text-[1.02rem] leading-relaxed space-y-8">

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">1. Verantwortlicher</h2>
              <p>Philipp Lukas Stüve</p>
              <p>Berliner Straße 25</p>
              <p>63477 Maintal</p>
              <p>E-Mail: support@astra-bot</p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">2. Überblick der Verarbeitungen</h2>
              <p>
                Die nachfolgende Übersicht fasst die Arten der verarbeiteten Daten und die Zwecke ihrer Verarbeitung zusammen und verweist auf die
                betroffenen Personen.
              </p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li>Bestandsdaten (z.&nbsp;B. Discord-Benutzername, Discord-ID)</li>
                <li>Nutzungsdaten (z.&nbsp;B. aufgerufene Seiten, Zugriffszeiten)</li>
                <li>Meta-/Kommunikationsdaten (z.&nbsp;B. IP-Adressen, Browserinformationen)</li>
                <li>Inhaltsdaten (z.&nbsp;B. Nachrichten in Tickets, Konfigurationseinstellungen)</li>
              </ul>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">3. Rechtsgrundlagen</h2>
              <p>Die Verarbeitung personenbezogener Daten erfolgt auf Grundlage der folgenden Rechtsgrundlagen:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li><strong>Einwilligung</strong> (Art. 6 Abs. 1 lit. a DSGVO) – z.&nbsp;B. bei der Nutzung optionaler Funktionen.</li>
                <li><strong>Vertragserfüllung</strong> (Art. 6 Abs. 1 lit. b DSGVO) – z.&nbsp;B. Bereitstellung des Bot-Dienstes und Dashboards.</li>
                <li><strong>Berechtigte Interessen</strong> (Art. 6 Abs. 1 lit. f DSGVO) – z.&nbsp;B. Sicherheit, Missbrauchsprävention, Analyse.</li>
              </ul>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">4. Datenverarbeitung durch den Discord Bot (Astra)</h2>
              <p>Astra verarbeitet Daten, die über die Discord-API bereitgestellt werden. Dazu gehören:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li><strong>Discord-Benutzer-ID und Benutzername</strong> – zur Identifikation und Zuordnung von Aktionen.</li>
                <li><strong>Server-ID (Guild-ID)</strong> – zur Zuordnung von Konfigurationen und Modulen.</li>
                <li><strong>Nachrichteninhalte</strong> – nur wenn für aktive Module erforderlich (z.&nbsp;B. Automod, Levelsystem, Tickets). Nachrichten werden nicht dauerhaft gespeichert, sofern nicht explizit konfiguriert (z.&nbsp;B. Modlog).</li>
                <li><strong>Rollen und Berechtigungen</strong> – zur Steuerung von Bot-Funktionen und Zugriffsrechten.</li>
                <li><strong>Voice-State-Daten</strong> – für Funktionen, die Sprachkanal-Aktivität erfordern.</li>
                <li><strong>Reaktionen</strong> – für das Reaction-Roles-Modul.</li>
              </ul>
              <p className="mt-3">
                Die Daten werden in einer MariaDB-Datenbank gespeichert. Gespeicherte Daten umfassen unter anderem: XP/Level-Stände, Economy-Daten,
                Moderationseinträge, Ticket-Verläufe, Server-Backups, Statistiken und Erinnerungen.
              </p>
              <p className="mt-2">
                Astra nutzt die Discord-Intents: <code className="text-[#7de3ff]">guilds</code>, <code className="text-[#7de3ff]">members</code>,{' '}
                <code className="text-[#7de3ff]">voice_states</code>, <code className="text-[#7de3ff]">messages</code>,{' '}
                <code className="text-[#7de3ff]">message_content</code>, <code className="text-[#7de3ff]">reactions</code>.
                Presence-Intents sind deaktiviert.
              </p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">5. Datenverarbeitung durch das Dashboard</h2>
              <p>Das Astra-Dashboard ist eine optionale Weboberfläche zur Verwaltung des Bots. Bei der Nutzung werden folgende Daten verarbeitet:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li><strong>Discord OAuth2-Authentifizierung</strong> – Bei der Anmeldung werden Discord-Benutzername, Avatar, E-Mail-Adresse und
                  Server-Mitgliedschaften über die Discord-API abgerufen. Die Authentifizierung erfolgt über OAuth2 mit PKCE.</li>
                <li><strong>Session-Daten</strong> – Zur Aufrechterhaltung der Anmeldung werden serverseitige Sessions verwendet. Sessions sind
                  zeitlich begrenzt und werden verschlüsselt gespeichert.</li>
                <li><strong>IP-Adresse und Browserinformationen</strong> – Werden bei jedem Seitenaufruf übermittelt und für Sicherheitszwecke
                  (z.&nbsp;B. Rate-Limiting, CSRF-Schutz) verarbeitet.</li>
                <li><strong>Konfigurationsdaten</strong> – Einstellungen, die über das Dashboard vorgenommen werden (z.&nbsp;B. Modulkonfigurationen,
                  Automod-Regeln), werden in der Datenbank gespeichert.</li>
                <li><strong>Support-Tickets</strong> – Ticket-Inhalte und zugehörige Metadaten werden für die Bearbeitung gespeichert.</li>
              </ul>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">6. Cookies und lokale Speicherung</h2>
              <p>Das Dashboard verwendet folgende Cookies und lokale Speichermechanismen:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li><strong>Session-Cookie</strong> – Technisch notwendig für die Authentifizierung. Wird beim Schließen des Browsers oder nach
                  Ablauf der Session gelöscht.</li>
                <li><strong>CSRF-Token</strong> – Technisch notwendig zum Schutz vor Cross-Site-Request-Forgery-Angriffen.</li>
                <li><strong>Cookie-Einstellungen</strong> – Speicherung Ihrer Cookie-Präferenzen im Local Storage.</li>
              </ul>
              <p className="mt-3">Es werden keine Tracking-Cookies oder Cookies von Drittanbietern eingesetzt.</p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">7. Hosting und Infrastruktur</h2>
              <p>
                Die Website und der Bot werden auf Servern in Deutschland / der EU gehostet. Der Hosting-Anbieter verarbeitet im Rahmen der
                Auftragsverarbeitung Zugriffsdaten (IP-Adressen, Zugriffszeiten, abgerufene Seiten).
              </p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">8. Datenweitergabe an Dritte</h2>
              <p>Personenbezogene Daten werden grundsätzlich nicht an Dritte weitergegeben, es sei denn:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li>Es besteht eine gesetzliche Verpflichtung.</li>
                <li>Die Weitergabe ist zur Vertragserfüllung erforderlich (z.&nbsp;B. Discord-API).</li>
                <li>Sie haben ausdrücklich eingewilligt.</li>
              </ul>
              <p className="mt-3">
                Durch die Nutzung der Discord-API werden Daten an Discord Inc. (San Francisco, USA) übermittelt. Es gelten die{' '}
                <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#7de3ff] hover:underline">
                  Datenschutzrichtlinien von Discord
                </a>.
              </p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">9. Speicherdauer</h2>
              <p>Personenbezogene Daten werden nur so lange gespeichert, wie es für die jeweiligen Zwecke erforderlich ist:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li>Server-Konfigurationen – bis zur Entfernung des Bots vom Server oder auf Anfrage.</li>
                <li>Benutzerdaten (XP, Economy etc.) – bis zur Löschung durch den Nutzer oder Server-Administrator.</li>
                <li>Moderationslogs – gemäß der vom Server-Administrator konfigurierten Aufbewahrungsdauer.</li>
                <li>Tickets – bis zur Löschung durch berechtigte Personen.</li>
                <li>Session-Daten – bis zum Ablauf der Session oder Logout.</li>
              </ul>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">10. Ihre Rechte</h2>
              <p>Sie haben folgende Rechte bezüglich Ihrer personenbezogenen Daten:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li><strong>Auskunftsrecht</strong> (Art. 15 DSGVO) – Recht auf Auskunft über die verarbeiteten Daten.</li>
                <li><strong>Berichtigungsrecht</strong> (Art. 16 DSGVO) – Recht auf Berichtigung unrichtiger Daten.</li>
                <li><strong>Löschungsrecht</strong> (Art. 17 DSGVO) – Recht auf Löschung Ihrer Daten.</li>
                <li><strong>Einschränkung der Verarbeitung</strong> (Art. 18 DSGVO).</li>
                <li><strong>Datenübertragbarkeit</strong> (Art. 20 DSGVO).</li>
                <li><strong>Widerspruchsrecht</strong> (Art. 21 DSGVO).</li>
                <li><strong>Widerruf der Einwilligung</strong> (Art. 7 Abs. 3 DSGVO).</li>
                <li><strong>Beschwerderecht</strong> bei einer Aufsichtsbehörde (Art. 77 DSGVO).</li>
              </ul>
              <p className="mt-3">
                Zur Ausübung Ihrer Rechte wenden Sie sich bitte an: <span className="text-[#7de3ff]">support@astra-bot</span>
              </p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">11. Datenlöschung</h2>
              <p>
                Sie können die Löschung Ihrer Daten jederzeit beantragen. Wird der Bot von einem Server entfernt, werden die zugehörigen
                Server-Konfigurationen nach einer angemessenen Frist automatisch gelöscht. Personenbezogene Nutzerdaten können auf Anfrage
                vollständig gelöscht werden.
              </p>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">12. Sicherheit</h2>
              <p>Wir setzen technische und organisatorische Maßnahmen ein, um Ihre Daten zu schützen. Dazu gehören unter anderem:</p>
              <ul className="mt-3 list-disc list-inside space-y-1">
                <li>Verschlüsselte Übertragung (HTTPS/TLS).</li>
                <li>Serverseitige Session-Verwaltung mit verschlüsselten Tokens.</li>
                <li>CSRF-Schutz und XSS-Prävention.</li>
                <li>Rate-Limiting zum Schutz vor Missbrauch.</li>
                <li>Service-zu-Service-Authentifizierung (Bearer-Token) zwischen Dashboard und Bot-API.</li>
                <li>Regelmäßige Sicherheitsupdates.</li>
              </ul>
            </section>

            <hr className="border-[#1c2038]" />

            <section>
              <h2 className="text-lg font-semibold text-white mb-3">13. Änderungen dieser Datenschutzerklärung</h2>
              <p>
                Wir behalten uns vor, diese Datenschutzerklärung anzupassen, um sie an geänderte Rechtslagen oder bei Änderungen des Dienstes
                anzupassen. Die jeweils aktuelle Fassung finden Sie stets auf dieser Seite.
              </p>
            </section>

          </div>
        </div>

        <div className="mt-16">
          <LandingFooter />
        </div>
      </main>
    </div>
  </div>
);
