import { AstraLogo } from '@/components/AstraLogo';
import { CookieSettingsTrigger } from '@/components/consent/CookieSettingsTrigger';
import {
  ctaLinks,
  footerSocialLinks,
  footerGroups,
} from '@/lib/landing-content';

export const LandingFooter = () => (
    <footer className="border-t border-[#1c2038] bg-[#0f1220] pt-10 pb-6">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.9fr)]">
        <div>
          <a href={ctaLinks.home} className="inline-flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#5f5ad6]/20 bg-[#4b46c8] shadow-lg transition-transform duration-200 group-hover:scale-105">
              <AstraLogo size={36} glow="soft" fill className="scale-[1.18]" alt="Astra" />
            </div>
            <div>
              <p className="text-[1.6rem] font-semibold leading-none tracking-tight text-white">Astra</p>
              <p className="text-sm text-[#8b93b3]">Discord Bot</p>
            </div>
          </a>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {footerGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#7b83a3]">{group.title}</p>
                <ul className="space-y-2">
                  {group.links.map((link) => (
                      <li key={link.label}>
                        <a href={link.href} className="text-sm text-[#9ca4c0] transition-colors duration-200 hover:text-white">{link.label}</a>
                      </li>
                  ))}
                </ul>
              </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2.5">
        {footerSocialLinks.map(({ label, href, icon: Icon }) => (
            <a key={label} href={href} aria-label={label} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#222842] bg-[#0f1225] text-[#9ca4c0] transition-colors duration-200 hover:border-[#4a5180] hover:text-white">
              <Icon className="h-4 w-4" />
            </a>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#1c2038] pt-4 text-sm text-[#6b7394]">
        <p>© 2026 Astra. Alle Rechte vorbehalten.</p>
        <div className="flex items-center gap-4">
          <CookieSettingsTrigger className="text-[#8b93b3] transition-colors duration-200 hover:text-white" />
          <p>v3.2.0</p>
        </div>
      </div>
    </footer>
);
