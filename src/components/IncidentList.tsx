import { Plus, Flame, ShieldAlert, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import { FormState } from '../types';

export interface IncidentListItem {
  id: string;
  numerEwid: string;
  miejscowosc: string;
  ulica: string;
  status: FormState['status'];
  rodzajZdarzenia: FormState['rodzajZdarzenia'];
  destinationPA?: FormState['destinationPA'];
  assignedOSP?: FormState['assignedOSP'];
  paProcessed?: FormState['paProcessed'];
  zastepySelected?: FormState['zastepySelected'];
}

interface IncidentListProps {
  incidents: IncidentListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
  role: 'KDR' | 'PA_JRG_1' | 'PA_JRG_2' | 'PA_JRG_3' | 'OSP';
}

export function IncidentList({ incidents, selectedId, onSelect, onCreateNew, role }: IncidentListProps) {
  // Filter incidents based on selected role
  const getFilteredIncidents = () => {
    if (role === 'KDR') {
      // KDR sees all incidents
      return incidents;
    }
    if (role === 'PA_JRG_1') {
      // JRG 1 buffer shows incidents dispatched to JRG 1
      return incidents.filter(inc => inc.destinationPA === 'JRG_1' || inc.id === 'local_incident');
    }
    if (role === 'PA_JRG_2') {
      // JRG 2 buffer shows incidents dispatched to JRG 2
      return incidents.filter(inc => inc.destinationPA === 'JRG_2' || inc.id === 'local_incident');
    }
    if (role === 'PA_JRG_3') {
      // JRG 3 buffer shows incidents dispatched to JRG 3
      return incidents.filter(inc => inc.destinationPA === 'JRG_3' || inc.id === 'local_incident');
    }
    if (role === 'OSP') {
      // OSP buffer shows incidents assigned to OSP, or where OSP vehicles (SF 33x-xx) participated
      return incidents.filter(inc => 
        inc.assignedOSP !== '' || 
        inc.id === 'local_incident' ||
        (inc.zastepySelected && inc.zastepySelected.some(v => v.startsWith('SF 33')))
      );
    }
    return incidents;
  };

  const filteredIncidents = getFilteredIncidents();

  const getStatusIcon = (status: FormState['status']) => {
    switch (status) {
      case 'ZGŁOSZENIE':
        return <Activity className="w-4 h-4 text-blue-400" />;
      case 'WYJAZD':
      case 'NA MIEJSCU':
        return <Flame className="w-4 h-4 text-red-500 animate-pulse" />;
      case 'LOKALIZACJA':
      case 'LIKWIDACJA':
        return <ShieldAlert className="w-4 h-4 text-amber-500" />;
      case 'ZAKOŃCZONE':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: FormState['status']) => {
    return status || 'NOWE';
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-r border-gray-800 w-full">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
          {role.startsWith('PA_JRG') ? `Bufor ${role.replace('PA_', '')}` : role === 'OSP' ? 'Bufor Zdarzeń OSP' : 'Zdarzenia KDR'}
        </h2>
        {role === 'KDR' && (
          <button
            onClick={onCreateNew}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-red-700 hover:bg-red-600 rounded transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nowa Karta</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            Brak zdarzeń w tym buforze.
          </div>
        ) : (
          filteredIncidents.map((incident) => {
            const isSelected = selectedId === incident.id;
            
            // Highlight JRG buffer unprocessed incidents in red
            const isUnprocessed = role.startsWith('PA_JRG') && !incident.paProcessed && incident.id !== 'local_incident';

            return (
              <button
                key={incident.id}
                onClick={() => onSelect(incident.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-red-950/60 border-red-800 text-white shadow-lg'
                    : isUnprocessed
                    ? 'bg-red-950/20 border-red-600 text-red-200 ring-1 ring-red-500/50 animate-pulse'
                    : 'bg-gray-950 border-gray-800 text-gray-300 hover:bg-gray-850 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-xs font-bold text-gray-400">
                    {incident.numerEwid || `ID: ${incident.id.substring(0, 8)}`}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    {isUnprocessed && (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500 animate-bounce" title="Wymaga zatwierdzenia przez PA!" />
                    )}
                    <span className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      incident.status === 'ZGŁOSZENIE' ? 'bg-blue-950 text-blue-400 border border-blue-900' :
                      incident.status === 'WYJAZD' || incident.status === 'NA MIEJSCU' ? 'bg-red-950 text-red-400 border border-red-900' :
                      incident.status === 'ZAKOŃCZONE' ? 'bg-green-950 text-green-400 border border-green-900' :
                      'bg-gray-900 text-gray-400 border border-gray-800'
                    }`}>
                      {getStatusIcon(incident.status)}
                      {getStatusLabel(incident.status)}
                    </span>
                  </div>
                </div>

                <div className="text-sm font-medium truncate">
                  {incident.rodzajZdarzenia || 'Zdarzenie Niezdefiniowane'}
                </div>

                <div className="text-xs text-gray-500 mt-1 truncate">
                  {incident.miejscowosc ? `${incident.miejscowosc}, ` : ''}
                  {incident.ulica || 'Brak adresu'}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
