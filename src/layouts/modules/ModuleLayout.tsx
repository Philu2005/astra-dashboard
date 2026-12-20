import React from 'react';
import { Outlet, useParams } from 'react-router-dom';
import ModuleSubNavigation from '@/components/modules/ModuleSubNavigation';
import { getModuleByKey } from '@/modules/registry';

type Props = {
  moduleKey: string;
};

const ModuleLayout: React.FC<Props> = ({ moduleKey }) => {
  const { guildId } = useParams();
  const module = getModuleByKey(moduleKey);

  if (!module) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight text-white">Unbekanntes Modul</h1>
        <p className="text-sm text-foreground/70">
          Das angeforderte Modul ist nicht verfügbar. Kehre zur Modulübersicht zurück.
        </p>
      </div>
    );
  }

  const Icon = module.icon;

  return (
    <div className="flex min-h-full flex-col">
      {/* Subnavigation wie bei den alten Seiten – Tabs unterhalb des Seitenheaders der Inhalte */}
      {module.subpages && module.subpages.length > 0 && (
        <div className="mb-3 sm:mb-4">
          <ModuleSubNavigation module={module} />
        </div>
      )}

      {/* Content */}
      <section className="mt-1">
        <Outlet />
      </section>
    </div>
  );
};

export default ModuleLayout;
