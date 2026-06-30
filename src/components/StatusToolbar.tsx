import React from 'react';
import { Play, MapPin, SearchCheck, CheckSquare, RotateCcw, ShieldCheck, Clock } from 'lucide-react';
import { FormState } from '../types';

interface StatusToolbarProps {
  formData: FormState;
  updateData: (fields: Partial<FormState>) => void;
  role: 'SK' | 'KDR';
}

interface StatusDefinition {
  id: FormState['status'];
  label: string;
  color: string;
  activeColor: string;
  icon: React.ComponentType<{ className?: string }>;
  timeField: keyof FormState;
  labelTime: string;
}

const STATUSES: StatusDefinition[] = [
  { 
    id: 'ZGŁOSZENIE', 
    label: 'Zgłoszenie', 
    color: 'bg-blue-900/40 text-blue-400 hover:bg-blue-900/60 border-blue-800', 
    activeColor: 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20',
    icon: Clock,
    timeField: 'czasZgloszenia',
    labelTime: 'Zgłoszono'
  },
  { 
    id: 'WYJAZD', 
    label: 'Alarm / Wyjazd', 
    color: 'bg-amber-900/40 text-amber-400 hover:bg-amber-900/60 border-amber-800', 
    activeColor: 'bg-amber-600 text-white border-amber-500 shadow-amber-500/20',
    icon: Play,
    timeField: 'czasAlarmu',
    labelTime: 'Wyjazd'
  },
  { 
    id: 'NA MIEJSCU', 
    label: 'Na Miejscu', 
    color: 'bg-red-900/40 text-red-400 hover:bg-red-900/60 border-red-800', 
    activeColor: 'bg-red-600 text-white border-red-500 shadow-red-500/20',
    icon: MapPin,
    timeField: 'czasPrzybycia',
    labelTime: 'Przybycie'
  },
  { 
    id: 'LOKALIZACJA', 
    label: 'Lokalizacja', 
    color: 'bg-purple-900/40 text-purple-400 hover:bg-purple-900/60 border-purple-800', 
    activeColor: 'bg-purple-600 text-white border-purple-500 shadow-purple-500/20',
    icon: SearchCheck,
    timeField: 'czasLokalizacji',
    labelTime: 'Lokalizacja'
  },
  { 
    id: 'LIKWIDACJA', 
    label: 'Likwidacja', 
    color: 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60 border-emerald-800', 
    activeColor: 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20',
    icon: CheckSquare,
    timeField: 'czasLikwidacji',
    labelTime: 'Zlikwidowano'
  },
  { 
    id: 'POWRÓT', 
    label: 'Powrót sił', 
    color: 'bg-gray-800 text-gray-400 hover:bg-gray-700 border-gray-700', 
    activeColor: 'bg-gray-600 text-white border-gray-500 shadow-gray-500/20',
    icon: RotateCcw,
    timeField: 'czasPowrotu',
    labelTime: 'Powrót'
  },
  { 
    id: 'ZAKOŃCZONE', 
    label: 'Zakończone', 
    color: 'bg-green-950/40 text-green-400 hover:bg-green-950/60 border-green-900', 
    activeColor: 'bg-green-600 text-white border-green-500 shadow-green-500/20',
    icon: ShieldCheck,
    timeField: 'czasPowrotu', // Shared or none
    labelTime: 'Zamknięto'
  }
];

export function StatusToolbar({ formData, updateData, role }: StatusToolbarProps) {
  const currentStatus = formData.status || 'ZGŁOSZENIE';

  const handleStatusChange = (statusId: FormState['status']) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5); // HH:MM
    const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const fullTimeStr = `${dateStr} o ${timeStr}`;

    const updates: Partial<FormState> = { status: statusId };

    // Automatically fill time fields depending on selected status
    if (statusId === 'ZGŁOSZENIE') {
      updates.czasZgloszenia = fullTimeStr;
      updates.dataZauwazenia = dateStr;
      updates.godzinaZauwazenia = timeStr;
    } else if (statusId === 'WYJAZD') {
      updates.czasAlarmu = fullTimeStr;
    } else if (statusId === 'NA MIEJSCU') {
      updates.czasPrzybycia = fullTimeStr;
    } else if (statusId === 'LOKALIZACJA') {
      updates.czasLokalizacji = fullTimeStr;
      updates.dataLokalizacji = dateStr;
      updates.godzinaLokalizacji = timeStr;
    } else if (statusId === 'LIKWIDACJA') {
      updates.czasLikwidacji = fullTimeStr;
      updates.dataZakonczenia = dateStr;
      updates.godzinaZakonczenia = timeStr;
    } else if (statusId === 'POWRÓT') {
      updates.czasPowrotu = fullTimeStr;
    } else if (statusId === 'ZAKOŃCZONE') {
      updates.status = 'ZAKOŃCZONE';
    }

    updateData(updates);
  };

  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          Status operacyjny zdarzenia
        </h3>
        <span className="text-xs text-gray-500 bg-gray-900 border border-gray-800 px-2 py-0.5 rounded-full">
          Rola: {role}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {STATUSES.map((status) => {
          const Icon = status.icon;
          const isActive = currentStatus === status.id;
          const hasTime = !!formData[status.timeField];
          const timeValue = formData[status.timeField] as string;

          return (
            <button
              key={status.id}
              onClick={() => handleStatusChange(status.id)}
              className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-all ${
                isActive 
                  ? status.activeColor + ' scale-105 border-solid border-2' 
                  : status.color
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-semibold">{status.label}</span>
              {hasTime && (
                <span className="text-[10px] mt-1 opacity-80 block truncate max-w-full font-mono bg-black/30 px-1 py-0.5 rounded">
                  {timeValue.includes(' o ') ? timeValue.split(' o ')[1] : timeValue}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
