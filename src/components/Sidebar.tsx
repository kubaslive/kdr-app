import React from 'react';
import { clsx } from 'clsx';
import { FileText, Clock, ShieldAlert, CheckCircle2, Activity, ClipboardList } from 'lucide-react';

export type TabId = 'general' | 'times' | 'operations' | 'forces_desc' | 'logs';

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS = [
  { id: 'general', label: 'Informacje Ogólne', icon: FileText },
  { id: 'times', label: 'Czasy i Zgłoszenie', icon: Clock },
  { id: 'operations', label: 'Działania i Sprzęt', icon: Activity },
  { id: 'forces_desc', label: 'Siły, Środki i Opis', icon: ShieldAlert },
  { id: 'logs', label: 'Dziennik Działań', icon: ClipboardList },
] as const;

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <div className="w-full bg-gray-950 text-white flex-shrink-0">
      <div className="p-4 md:p-6 border-b border-gray-900/60">
        <h1 className="text-md font-bold uppercase tracking-wider flex items-center gap-2 text-white">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          Sekcje Karty
        </h1>
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">Podgląd operacyjny</p>
      </div>
      <nav className="p-4 flex overflow-x-auto md:flex-col md:overflow-x-visible md:space-y-1.5 space-x-2 md:space-x-0 scrollbar-hide">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as TabId)}
              className={clsx(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all w-full text-left border",
                isActive 
                  ? "bg-red-950/60 text-red-400 border-red-900 font-bold shadow-md" 
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-900 border-transparent"
              )}
            >
              <Icon className={clsx("w-4.5 h-4.5", isActive ? "text-red-400 animate-pulse" : "text-gray-500")} />
              <span className="text-sm">{tab.label}</span>
              {isActive && <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-red-400 opacity-80 hidden md:block" />}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
