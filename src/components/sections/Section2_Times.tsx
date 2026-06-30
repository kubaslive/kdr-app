import React from 'react';
import { FormState } from '../../types';
import { Input, Label, Select } from '../ui';
import { Clock, ShieldAlert, Hash } from 'lucide-react';

interface Props {
  data: FormState;
  updateData: (fields: Partial<FormState>) => void;
  role?: 'KDR' | 'PA_JRG_1' | 'PA_JRG_2' | 'PA_JRG_3' | 'OSP';
}

export function Section2_Times({ data, updateData, role = 'KDR' }: Props) {
  const isJRG = role.startsWith('PA_JRG');
  
  // Determine JRG prefix
  const getJrgPrefix = () => {
    if (role === 'PA_JRG_1') return '1201001-';
    if (role === 'PA_JRG_2') return '1201002-';
    if (role === 'PA_JRG_3') return '1201003-';
    return '';
  };

  const jrgPrefix = getJrgPrefix();
  
  // Extract index from meldunek string (e.g. "1201001-0123" -> "0123")
  const getMeldunekIndex = () => {
    if (jrgPrefix && data.numerEwid.startsWith(jrgPrefix)) {
      return data.numerEwid.replace(jrgPrefix, '');
    }
    return '';
  };

  const handleMeldunekIndexChange = (val: string) => {
    const cleanVal = val.replace(/\D/g, '').substring(0, 4); // Digits only, max 4 chars
    updateData({ numerEwid: `${jrgPrefix}${cleanVal}` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Czasy i Zgłoszenie (Sekcja 10-13)</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Dispatch Center Inputs (Meldunek & Official Times) */}
        <div className="space-y-4">
          
          {/* Meldunek Prefix Helper Section */}
          {isJRG ? (
            <div className="border border-amber-200 p-4 rounded-md bg-amber-50/40 shadow-sm space-y-3">
              <h3 className="font-semibold text-amber-900 flex items-center gap-1.5 border-b border-amber-200/50 pb-2">
                <Hash className="w-4 h-4 text-amber-700" />
                Generuj Numer Meldunku (PA)
              </h3>
              <div className="flex items-center gap-2">
                <span className="font-mono bg-gray-200 text-gray-800 py-1.5 px-3 rounded text-sm border font-bold">
                  {jrgPrefix}
                </span>
                <Input
                  type="text"
                  value={getMeldunekIndex()}
                  onChange={e => handleMeldunekIndexChange(e.target.value)}
                  placeholder="cztery cyfry (np. 0148)"
                  className="font-mono text-sm tracking-widest focus:ring-amber-500"
                />
              </div>
              <p className="text-[10px] text-gray-500">
                Wyróżnik przypisany automatycznie dla konta {role.replace('PA_', '')}. Pełny numer: <strong className="font-mono">{data.numerEwid || 'niekompletny'}</strong>
              </p>
            </div>
          ) : (
            <div className="border p-4 rounded-md bg-gray-50 border-gray-200 shadow-sm space-y-2">
              <h3 className="font-semibold text-gray-700 flex items-center gap-1.5 border-b pb-1.5">
                <Hash className="w-4 h-4" />
                1. Numer Ewidencyjny
              </h3>
              <p className="font-mono text-lg font-bold text-gray-800">
                {data.numerEwid || 'Brak nadanego numeru (Czeka na PA JRG)'}
              </p>
            </div>
          )}

          {/* Czas Zdarzenia */}
          <div className="border p-4 rounded-md bg-white shadow-sm space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
              <Clock className="w-4 h-4 text-red-600" />
              10. Czas Zdarzenia (Zgłoszenie)
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data (Zauważenie)</Label>
                <Input 
                  type="date" 
                  value={data.dataZauwazenia} 
                  onChange={e => updateData({dataZauwazenia: e.target.value})} 
                  disabled={!isJRG}
                  className={!isJRG ? 'bg-gray-50' : ''}
                />
              </div>
              <div className="space-y-2">
                <Label>Godzina</Label>
                <Input 
                  type="time" 
                  value={data.godzinaZauwazenia} 
                  onChange={e => updateData({godzinaZauwazenia: e.target.value})} 
                  disabled={!isJRG}
                  className={!isJRG ? 'bg-gray-50' : ''}
                />
              </div>
            </div>
          </div>

          {/* Działania Ratownicze */}
          <div className="border p-4 rounded-md bg-white shadow-sm space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
              <Clock className="w-4 h-4 text-red-600" />
              11. Czas Działań Ratowniczych
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data (Lokalizacja)</Label>
                <Input 
                  type="date" 
                  value={data.dataLokalizacji} 
                  onChange={e => updateData({dataLokalizacji: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Godzina</Label>
                <Input 
                  type="time" 
                  value={data.godzinaLokalizacji} 
                  onChange={e => updateData({godzinaLokalizacji: e.target.value})} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data (Zakończenie)</Label>
                <Input 
                  type="date" 
                  value={data.dataZakonczenia} 
                  onChange={e => updateData({dataZakonczenia: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Godzina</Label>
                <Input 
                  type="time" 
                  value={data.godzinaZakonczenia} 
                  onChange={e => updateData({godzinaZakonczenia: e.target.value})} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Pierwszy podmiot przybył po przebyciu (km)</Label>
              <Input 
                type="number" 
                step="0.1" 
                value={data.pierwszyPodmiotPrzybyłPo} 
                onChange={e => updateData({pierwszyPodmiotPrzybyłPo: e.target.value})} 
              />
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Timeline Log */}
        <div className="border p-4 rounded-md bg-white shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            Szczegółowy log czasów operacyjnych
          </h3>
          <p className="text-xs text-gray-500">
            KDR oraz PA wprowadzają czasy operacyjne.
          </p>

          <div className="space-y-3 font-mono text-sm">
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">1. Czas zgłoszenia (SK):</span>
              <Input 
                value={data.czasZgloszenia || ''} 
                onChange={e => updateData({czasZgloszenia: e.target.value})} 
                placeholder="Nie zarejestrowano" 
                disabled={!isJRG}
                className="w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0"
              />
            </div>
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">2. Czas wyjazdu z bazy:</span>
              <Input 
                value={data.czasAlarmu || ''} 
                onChange={e => updateData({czasAlarmu: e.target.value})} 
                placeholder="Czas alarmowania" 
                disabled={!isJRG}
                className={`w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0 ${!isJRG ? 'text-gray-400' : ''}`}
              />
            </div>
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">3. Czas przybycia na miejsce:</span>
              <Input 
                value={data.czasPrzybycia || ''} 
                onChange={e => updateData({czasPrzybycia: e.target.value})} 
                placeholder="Czas wejścia na miejsce" 
                className="w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0"
              />
            </div>
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">4. Czas lokalizacji pożaru:</span>
              <Input 
                value={data.czasLokalizacji || ''} 
                onChange={e => updateData({czasLokalizacji: e.target.value})} 
                placeholder="Lokalizacja zagrożenia" 
                className="w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0"
              />
            </div>
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">5. Czas likwidacji zagrożenia:</span>
              <Input 
                value={data.czasLikwidacji || ''} 
                onChange={e => updateData({czasLikwidacji: e.target.value})} 
                placeholder="Likwidacja zagrożenia" 
                className="w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0"
              />
            </div>
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-gray-600 font-sans">6. Czas powrotu do bazy:</span>
              <Input 
                value={data.czasPowrotu || ''} 
                onChange={e => updateData({czasPowrotu: e.target.value})} 
                placeholder="Powrót zastępów" 
                disabled={!isJRG}
                className={`w-48 h-8 text-xs text-right bg-transparent border-0 focus:ring-0 focus:border-0 ${!isJRG ? 'text-gray-400' : ''}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-4 rounded-md border shadow-sm">
        <div className="space-y-2">
          <Label>12. Zauważenie zdarzenia przez</Label>
          <Select value={data.zauwazeniePrzez} onChange={e => updateData({zauwazeniePrzez: e.target.value})}>
            <option value="">-- Wybierz --</option>
            <option value="INSTALACJĘ WYKRYWANIA">Instalację wykrywania</option>
            <option value="PRACOWNIKÓW / MIESZKAŃCÓW">Pracowników / Mieszkańców</option>
            <option value="SAMOLOTY">Samoloty</option>
            <option value="NADZÓR W OBIEKCIE">Nadzór w obiekcie</option>
            <option value="OSOBY POSTRONNE">Osoby postronne</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>13. Zgłoszono zdarzenie</Label>
          <Select value={data.zgloszonoZdarzenie} onChange={e => updateData({zgloszonoZdarzenie: e.target.value})}>
            <option value="">-- Wybierz --</option>
            <option value="TELEFONICZNIE">Telefonicznie</option>
            <option value="PRZEZ RADIO">Przez radio</option>
            <option value="MONITORING">Monitoring</option>
            <option value="W INNY SPOSÓB">W inny sposób</option>
          </Select>
        </div>
      </div>
    </div>
  );
}
