import React from 'react';
import { FormState } from '../../types';
import { Label, Checkbox, Textarea, Input } from '../ui';
import { ClipboardList, Activity } from 'lucide-react';

interface Props {
  data: FormState;
  updateData: (fields: Partial<FormState>) => void;
}

export function Section4_Operations({ data, updateData }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Działania i Sprzęt (Sekcje 16-17)</h2>
      </div>

      {/* Surface and Other Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md bg-white shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="powierzchnia">Powierzchnia zdarzenia (m²)</Label>
          <Input
            id="powierzchnia"
            type="text"
            value={data.powierzchniaZdarzenia || ''}
            onChange={e => updateData({ powierzchniaZdarzenia: e.target.value })}
            placeholder="np. 150 m² lub 2 ha"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="inneSluzby">Inne służby na miejscu (np. ZRM, Policja)</Label>
          <Input
            id="inneSluzby"
            type="text"
            value={data.inneSluzbyText || ''}
            onChange={e => updateData({ inneSluzbyText: e.target.value })}
            placeholder="Opisz słownie, np. ZRM (2x), Policja (1x WRD), Pogotowie Gazowe"
          />
        </div>
      </div>

      {/* Operations description */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
          <ClipboardList className="w-4 h-4 text-red-600" />
          16. Rodzaj Prowadzonych Działań Ratowniczych
        </h3>
        <p className="text-xs text-gray-500 mb-1">Opisz główne działania ratownicze przeprowadzone na miejscu:</p>
        <Textarea 
          value={data.dzialaniaRatownicze} 
          onChange={e => updateData({dzialaniaRatownicze: e.target.value})} 
          rows={4}
          placeholder="np. 1. Podawanie prądów gaśniczych w natarciu, 6. Ewakuacja ludzi..."
        />
      </div>

      {/* Equipment checklist */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 flex items-center gap-1.5 border-b pb-2">
          <Activity className="w-4 h-4 text-red-600" />
          17. Działania Ratownicze Prowadzono z Użyciem Sprzętu
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox id="s_gasz" checked={data.sprzetPodrecznyGasz} onChange={e => updateData({sprzetPodrecznyGasz: e.target.checked})} />
            <Label htmlFor="s_gasz">Podręcznego sprzętu gaśniczego</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="s_burz" checked={data.sprzetPodrecznyBurz} onChange={e => updateData({sprzetPodrecznyBurz: e.target.checked})} />
            <Label htmlFor="s_burz">Podręcznego sprzętu burzącego</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="p_szlam" checked={data.pompySzlamowe} onChange={e => updateData({pompySzlamowe: e.target.checked})} />
            <Label htmlFor="p_szlam">Pomp szlamowych</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="p_poz" checked={data.pompyPozarnicze} onChange={e => updateData({pompyPozarnicze: e.target.checked})} />
            <Label htmlFor="p_poz">Pomp pożarniczych</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="a_odoch" checked={data.aparatyOchronyDrogOds} onChange={e => updateData({aparatyOchronyDrogOds: e.target.checked})} />
            <Label htmlFor="a_odoch">Aparatów ochrony dróg oddechowych</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="d_przenosne" checked={data.drabinyPrzenosne} onChange={e => updateData({drabinyPrzenosne: e.target.checked})} />
            <Label htmlFor="d_przenosne">Drabin przenośnych</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="d_mech" checked={data.drabinyMechaniczne} onChange={e => updateData({drabinyMechaniczne: e.target.checked})} />
            <Label htmlFor="d_mech">Drabin mechanicznych i podnośników</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="z_opatrunkowe" checked={data.zestawyOpatrunkowe} onChange={e => updateData({zestawyOpatrunkowe: e.target.checked})} />
            <Label htmlFor="z_opatrunkowe">Zestawu opatrunkowego</Label>
          </div>
        </div>
      </div>

      {/* Handover comments */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">
          Informacje o przekazaniu miejsca zdarzenia
        </h3>
        <Textarea
          value={data.przekazanieMiejsca || ''}
          onChange={e => updateData({ przekazanieMiejsca: e.target.value })}
          rows={3}
          placeholder="np. Miejsce zdarzenia przekazano właścicielowi. Pouczono o konieczności dozorowania pogorzeliska..."
        />
      </div>
    </div>
  );
}
