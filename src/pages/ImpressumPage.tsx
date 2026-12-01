import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';

export const ImpressumPage = () => (
  <div className="min-h-screen bg-[#070912] text-white relative overflow-hidden">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
    </div>

    <div className="relative z-10">
      <SharedNavbar activeRoute="/impressum" />
      <main className="max-w-4xl mx-auto px-6 py-14 sm:py-20">
        <a href="/" className="inline-flex items-center gap-3 rounded-xl border border-layout-divider bg-layout-topbar/70 px-4 py-2.5 hover:bg-layout-hover transition-colors group">
          <div className="relative flex items-center justify-center w-9 h-9 bg-[#4b46c8] rounded-xl shadow-astra-glow border border-[#5f5ad6]/20 overflow-hidden shrink-0 transition-transform group-hover:scale-105">
            <AstraLogo size={32} glow="soft" fill className="scale-[1.18]" alt="Astra" />
          </div>
          <span className="font-semibold tracking-tight text-white">Astra</span>
        </a>

        <section className="mt-8 sm:mt-12 rounded-[1.4rem] border border-layout-divider bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-8 md:p-10 shadow-astra">
          <h1 className="text-[2rem] sm:text-[2.5rem] leading-tight tracking-[-0.02em] font-semibold">Impressum</h1>
          <p className="mt-2 text-sm text-[#8b93b3]">Stand: Dezember 2026</p>

          <div className="mt-8 space-y-8 text-[#c2c8df] text-[0.95rem] sm:text-[1.05rem] leading-relaxed">
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Angaben gemäß § 5 TMG</h2>
              <p>Philipp Lukas Stüve</p>
              <p>Berliner Straße 25</p>
              <p>63477 Maintal</p>
              <p>Deutschland</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Kontakt</h2>
              <p>Telefon: +49 1743492584</p>
              <p>E-Mail: support@astra-bot</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV</h2>
              <p>Philipp Lukas Stüve</p>
              <p>MBerliner Straße 25</p>
              <p>63477 Maintal</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">EU-Streitschlichtung</h2>
              <p>
                Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{' '}
                <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener noreferrer" className="text-[#7de3ff] hover:underline">
                  https://ec.europa.eu/consumers/odr/
                </a>
              </p>
              <p className="mt-2">Unsere E-Mail-Adresse finden Sie oben im Impressum.</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Verbraucherstreitbeilegung / Universalschlichtungsstelle</h2>
              <p>
                Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Haftung für Inhalte</h2>
              <p>
                Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
                Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu
                überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
              </p>
              <p className="mt-2">
                Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.
                Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden
                von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Haftung für Links</h2>
              <p>
                Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese
                fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
                der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft.
                Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.
              </p>
              <p className="mt-2">
                Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht
                zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Urheberrecht</h2>
              <p>
                Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die
                Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der
                schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht
                kommerziellen Gebrauch gestattet.
              </p>
              <p className="mt-2">
                Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere
                werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir
                um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
);
