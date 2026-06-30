import { ActivityLogEntry } from '../types';
import { Clock, CheckCircle, Radio, Flame, Plus, ShieldAlert, ArrowRight, User } from 'lucide-react';

interface Props {
  activityLog?: ActivityLogEntry[];
}

export function IncidentActivityLog({ activityLog = [] }: Props) {
  const sortedLogs = [...activityLog].sort((a, b) => b.timestamp - a.timestamp);

  const getLogIcon = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes('utworzono') || t.includes('nowe')) {
      return <Plus className="w-3.5 h-3.5 text-blue-400" />;
    }
    if (t.includes('zatwierdz') || t.includes('zakończen') || t.includes('lokalizacj')) {
      return <CheckCircle className="w-3.5 h-3.5 text-green-400" />;
    }
    if (t.includes('zastęp') || t.includes('wóz') || t.includes('sił')) {
      return <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" />;
    }
    if (t.includes('czas') || t.includes('godzin') || t.includes('wyjazd')) {
      return <Clock className="w-3.5 h-3.5 text-amber-400" />;
    }
    if (t.includes('adres') || t.includes('miejscow') || t.includes('ulic')) {
      return <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />;
    }
    return <Radio className="w-3.5 h-3.5 text-gray-400" />;
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit' });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-800 pb-2 mb-4">
        <h2 className="text-lg font-semibold text-white">Dziennik Działań Zdarzenia</h2>
        <p className="text-xs text-gray-500 mt-1">
          Chronologiczny zapis zdarzeń i operacji na karcie zdarzenia (synchronizowany w chmurze).
        </p>
      </div>

      {sortedLogs.length === 0 ? (
        <div className="text-center py-12 bg-gray-950/40 border border-gray-850 rounded-xl space-y-3">
          <Radio className="w-10 h-10 text-gray-700 mx-auto animate-pulse" />
          <h3 className="text-sm font-medium text-gray-400">Dziennik jest pusty</h3>
          <p className="text-xs text-gray-600 max-w-xs mx-auto">
            Zmiany w adresie, statusie, czasach lub zastępach automatycznie wygenerują wpisy w logu zdarzenia.
          </p>
        </div>
      ) : (
        <div className="relative border-l border-gray-800 ml-3 pl-6 space-y-6 py-2">
          {sortedLogs.map((entry, idx) => {
            const isPA = entry.role.startsWith('PA_JRG');
            
            return (
              <div key={idx} className="relative group">
                {/* Timeline node */}
                <div className={`absolute -left-[35px] top-0.5 w-6 h-6 rounded-full border flex items-center justify-center bg-gray-950 transition-all ${
                  isPA ? 'border-amber-900 group-hover:border-amber-700' : 'border-red-900 group-hover:border-red-700'
                }`}>
                  {getLogIcon(entry.text)}
                </div>

                {/* Log Entry Box */}
                <div className="bg-gray-950/40 border border-gray-850/80 rounded-lg p-3 hover:border-gray-800 transition-colors shadow-sm">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 font-mono bg-gray-900 px-1.5 py-0.5 rounded border border-gray-800">
                        {formatDate(entry.timestamp)} {formatTime(entry.timestamp)}
                      </span>
                      
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide ${
                        isPA 
                          ? 'bg-amber-950/60 text-amber-400 border border-amber-900' 
                          : entry.role === 'OSP'
                          ? 'bg-blue-950/60 text-blue-400 border border-blue-900'
                          : 'bg-red-950/60 text-red-400 border border-red-900'
                      }`}>
                        {entry.role.replace('PA_', '')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-gray-600 truncate max-w-[150px]" title={entry.userEmail}>
                      <User className="w-3 h-3 text-gray-600 shrink-0" />
                      <span className="truncate">{entry.userEmail.split('@')[0]}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 font-medium leading-relaxed">
                    {entry.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
