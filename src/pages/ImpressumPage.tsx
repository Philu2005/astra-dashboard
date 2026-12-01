import { ArrowLeft } from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';
import { LandingFooter } from '@/components/landing/LandingFooter';

export const ImpressumPage = () => (
  <div className="min-h-screen bg-[#070912] text-white relative overflow-hidden">
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(75,70,200,0.18)_0%,transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(125,227,255,0.06)_0%,transparent_50%)]" />
    </div>

    <div className="relative z-10">
      <SharedNavbar activeRoute="/impressum" />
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
            <h1 className="text-[2rem] sm:text-[2.5rem] leading-tight tracking-[-0.02em] font-bold">Impressum</h1>
            <p className="text-sm text-[#8b93b3]">Stand: Dezember 2026</p>
          </div>
        </div>

        <div className="space-y-6">
          {[
            {
              title: 'Angaben gemäß § 5 TMG',
              content: (
                <>
                  <p>Philipp Lukas Stüve</p>
                  <p>Berliner Straße 25</p>
                  <p>63477 Maintal</p>
                  <p>Deutschland</p>
                </>
              ),
            },
            {
              title: 'Kontakt',
              content: (
                <>
                  <p>Telefon: +49 1743492584</p>
                  <p>E-Mail: support@astra-bot</p>
                </>
              ),
            },
            {
              title: 'Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV',
              content: (
                <>
                  <p>Philipp Lukas Stüve</p>
                  <p>Berliner Straße 25</p>
                  <p>63477 Maintal</p>
                </>
              ),
            },
            {
              title: 'EU-Streitschlichtung',
              content: (
                <>
                  <p>
                    Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{' '}
                    <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener noreferrer" className="text-[#7de3ff] hover:underline">
                      https://ec.europa.eu/consumers/odr/
                    </a>
                  </p>
                  <p className="mt-2">Unsere E-Mail-Adresse finden Sie oben im Impressum.</p>
                </>
              ),
            },
            {
              title: 'Verbraucherstreitbeilegung / Universalschlichtungsstelle',
              content: (
                <p>
                  Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
                </p>
              ),
            },
            {
              title: 'Haftung für Inhalte',
              content: (
                <>
                  <p>
                    Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
                    Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu
                    überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
                  </p>
                  <p className="mt-3">
                    Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.
                    Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden
                    von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
                  </p>
                </>
              ),
            },
            {
              title: 'Haftung für Links',
              content: (
                <>
                  <p>
                    Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese
                    fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
                    der Seiten verantwortlich.
                  </p>
                  <p className="mt-3">
                    Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht
                    zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.
                  </p>
                </>
              ),
            },
            {
              title: 'Urheberrecht',
              content: (
                <>
                  <p>
                    Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die
                    Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der
                    schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
                  </p>
                  <p className="mt-3">
                    Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Sollten Sie
                    trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von
                    Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.
                  </p>
                </>
              ),
            },
          ].map((section) => (
            <div key={section.title} className="rounded-2xl border border-[#1c2038] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-white mb-3">{section.title}</h2>
              <div className="text-[#c2c8df] text-[0.95rem] sm:text-[1.02rem] leading-relaxed">
                {section.content}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <LandingFooter />
        </div>
      </main>
    </div>
  </div>
);
