import React, { useState } from 'react';
import { Cog, Paintbrush } from 'lucide-react';
import { cn } from '@/lib/utils';
import ServerSettingsPlaceholder from './ServerSettingsPlaceholder';
import BotPersonalizationPage from './BotPersonalizationPage';

type SettingsTab = 'general' | 'personalization';

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'Allgemein', icon: Cog },
  { id: 'personalization', label: 'Bot-Personalisierung', icon: Paintbrush },
];

const ServerSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="flex gap-1 border-b border-[#2a2f45] pb-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 text-[0.9rem] font-medium transition-colors duration-200 border-b-2 -mb-[1px]',
                isActive
                  ? 'border-[#4b46c8] text-white'
                  : 'border-transparent text-[#8288a5] hover:text-[#c1c7de]'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'general' && <ServerSettingsPlaceholder />}
      {activeTab === 'personalization' && <BotPersonalizationPage />}
    </div>
  );
};

export default ServerSettingsPage;
