import React from 'react';
import { FormState } from '../../types';
import { Input, Label, Textarea } from '../ui';
import { PRESET_ZASTEPY } from '../../lib/zastepyData';
import { Flame, ShieldAlert } from 'lucide-react';

interface Props {
  data: FormState;
  updateData: (fields: Partial<FormState>) => void;
}

export function Section3_ForcesAndDesc({ data, updateData }: Props) {
  const selectedVehicles = data.zastepySelected || [];

  const handleZastepToggle = (zastepName: string) => {
    const next = selectedVehicles.includes(zastepName)
      ? selectedVehicles.filter(v => v !== zastepName)
      : [...selectedVehicles, zastepName];
    
    // Automatically calculate pojazdy JRG and OSP
    const countJrg = next.filter(v => v.includes('329') || v.includes('322') || v.includes('323')).length;
    const countOsp = next.filter(v => v.includes('339') || v.includes('337')).length;

    updateData({
      zastepySelected: next,
      pojazdyJRG: countJrg > 0 ? countJrg.toString() : '',
      pojazdyOSP_KSRG: countOsp > 0 ? countOsp.toString() : ''
    });
  };

  // Group preset vehicles by station
  const stations = Array.from(new Set(PRESET_ZASTEPY.map(v => v.station)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Siły i Środki / Opis (Sekcje 14, 33-36)</h2>
      </div>

      {/* Preset Vehicles Checklist */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
          <Flame className="w-4 h-4 text-red-600" />
          Wybór Zastępów JOP (Katowice)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {stations.map(station => (
            <div key={station} className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b pb-1">
                {station}
              </h4>
              <div className="space-y-1.5">
                {PRESET_ZASTEPY.filter(v => v.station === station).map(zastep => {
                  const isChecked = selectedVehicles.includes(zastep.name);
                  return (
                    <label key={zastep.id} className="flex items-center space-x-2.5 text-sm text-gray-700 cursor-pointer select-none py-1 hover:bg-gray-50 rounded px-1 transition-colors">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleZastepToggle(zastep.name)}
                        className="rounded border-gray-300 text-red-600 focus:ring-red-500 w-4 h-4"
                      />
                      <span>
                        <strong className="font-mono">{zastep.name}</strong> - {zastep.type}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Raw Counts Fields */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">
          14. Liczbowe podsumowanie sił i środków
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 border-r pr-4">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">JRG (Jednostki Państwowe)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Pojazdy</Label>
                <Input type="number" value={data.pojazdyJRG} onChange={e => updateData({pojazdyJRG: e.target.value})} />
              </div>
              <div className="space-y-1">
                <Label>Osoby (Stan)</Label>
                <Input type="number" value={data.osobyJRG} onChange={e => updateData({osobyJRG: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">OSP (Ochotnicze)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Pojazdy</Label>
                <Input type="number" value={data.pojazdyOSP_KSRG} onChange={e => updateData({pojazdyOSP_KSRG: e.target.value})} />
              </div>
              <div className="space-y-1">
                <Label>Osoby (Stan)</Label>
                <Input type="number" value={data.osobyOSP_KSRG} onChange={e => updateData({osobyOSP_KSRG: e.target.value})} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Victim Statistics (Official PSP IZZ Table) */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
          <ShieldAlert className="w-4 h-4 text-red-600" />
          Statystyki Poszkodowanych (IZZ)
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 border border-gray-200 text-xs font-bold text-gray-500 uppercase">Grupa poszkodowanych</th>
                <th className="p-2 border border-gray-200 text-xs font-bold text-gray-500 uppercase text-center">Ranni</th>
                <th className="p-2 border border-gray-200 text-xs font-bold text-gray-500 uppercase text-center">Śmierć</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-200 font-medium">Dorośli</td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.ranniDorosli} onChange={e => updateData({ ranniDorosli: e.target.value })} className="h-8 text-center" />
                </td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.smiercDorosli} onChange={e => updateData({ smiercDorosli: e.target.value })} className="h-8 text-center" />
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-200 font-medium">Dzieci (do lat 18)</td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.ranniDzieci} onChange={e => updateData({ ranniDzieci: e.target.value })} className="h-8 text-center" />
                </td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.smiercDzieci} onChange={e => updateData({ smiercDzieci: e.target.value })} className="h-8 text-center" />
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-200 font-medium">Strażacy (ratownicy)</td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.ranniStrazacy} onChange={e => updateData({ ranniStrazacy: e.target.value })} className="h-8 text-center" />
                </td>
                <td className="p-2 border border-gray-200">
                  <Input type="number" min="0" value={data.smiercStrazacy} onChange={e => updateData({ smiercStrazacy: e.target.value })} className="h-8 text-center" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Description fields */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">33. Szczegółowy Opis Zdarzenia</h3>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>1. Opis przebiegu działań ratowniczych. Zagrożenia i utrudnienia. Zużyty i uszkodzony sprzęt.</Label>
            <Textarea 
              value={data.opisZdarzenia} 
              onChange={e => updateData({opisZdarzenia: e.target.value})} 
              rows={5}
              placeholder="Opisz przebieg akcji ratowniczej..."
            />
          </div>
          
          <div className="space-y-2">
            <Label>2. Przybyli na miejsce zdarzenia</Label>
            <Textarea 
              value={data.przybyliNaMiejsce} 
              onChange={e => updateData({przybyliNaMiejsce: e.target.value})} 
              rows={2}
              placeholder="np. Policja WRD Katowice, ZRM WPR Katowice..."
            />
          </div>

          <div className="space-y-2">
            <Label>3. Uległo zniszczeniu lub spaleniu</Label>
            <Textarea 
              value={data.ulegloZniszczeniu} 
              onChange={e => updateData({ulegloZniszczeniu: e.target.value})} 
              rows={2}
              placeholder="np. całe poddasze budynku mieszkalnego, samochód osobowy..."
            />
          </div>

          <div className="space-y-2">
            <Label>4. Warunki atmosferyczne</Label>
            <Input 
              value={data.warunkiAtmosferyczne} 
              onChange={e => updateData({warunkiAtmosferyczne: e.target.value})} 
              placeholder="np. brak opadów, wiatr umiarkowany, temp. +15C"
            />
          </div>

          <div className="space-y-2">
            <Label>5. Przekazanie miejsca zdarzenia - wnioski i uwagi wynikające z przebiegu działań ratowniczych</Label>
            <Textarea 
              value={data.uwagiKDR} 
              onChange={e => updateData({uwagiKDR: e.target.value})} 
              rows={2}
              placeholder="Wpisz uwagi lub wnioski KDR..."
            />
          </div>
        </div>
      </div>

      {/* Info author */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">36. Informację Sporządził</h3>
        <div className="space-y-2">
          <Label>Stopień, nazwisko i imię</Label>
          <Input 
            value={data.sporzadzil} 
            onChange={e => updateData({sporzadzil: e.target.value})} 
            placeholder="np. asp. sztab. Adam Nowak"
          />
        </div>
      </div>

    </div>
  );
}
