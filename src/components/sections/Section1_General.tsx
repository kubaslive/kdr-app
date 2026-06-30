import { useState } from 'react';
import { FormState } from '../../types';
import { Input, Label, Select, Checkbox } from '../ui';
import { MapPin, CheckCircle, AlertCircle, Loader2, ShieldAlert } from 'lucide-react';

interface Props {
  data: FormState;
  updateData: (fields: Partial<FormState>) => void;
}

export function Section1_General({ data, updateData }: Props) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<'IDLE' | 'VALID' | 'INVALID'>('IDLE');

  // Quick reset to Katowice
  const handleSetKatowice = () => {
    updateData({
      wojewodztwo: 'Śląskie',
      powiat: 'Katowice',
      gmina: 'Katowice',
      miejscowosc: 'Katowice',
      ulica: '',
      nrDomu: ''
    });
    setValidationStatus('IDLE');
  };

  // Validate address using Nominatim
  const handleCheckAddress = async () => {
    const query = `${data.ulica} ${data.nrDomu}, ${data.miejscowosc}, Polska`;
    if (!data.miejscowosc.trim()) {
      alert('Wpisz przynajmniej miejscowość, aby sprawdzić poprawność!');
      return;
    }

    setIsValidating(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1`,
        { headers: { 'User-Agent': 'Karta-Zdarzenia-KDR-App/1.0' } }
      );
      if (!response.ok) throw new Error('Network error');
      const results = await response.json();

      if (results && results.length > 0) {
        const { lat, lon } = results[0];
        updateData({
          wspolrzedneGeo: `${parseFloat(lat).toFixed(6)}, ${parseFloat(lon).toFixed(6)}`
        });
        setValidationStatus('VALID');
      } else {
        setValidationStatus('INVALID');
      }
    } catch (e) {
      console.error(e);
      setValidationStatus('INVALID');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Informacje Ogólne (Sekcja 1-9)</h2>
      </div>

      {/* 1. Identification Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="numerEwid">1. Numer Ewidencyjny (Nadaje JRG)</Label>
          <Input 
            id="numerEwid" 
            value={data.numerEwid} 
            onChange={e => updateData({ numerEwid: e.target.value })} 
            placeholder="np. 1201001-0231 (Nadawany przez PA)"
            className="font-mono text-sm bg-gray-50 border-gray-200"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="wspolrzedneGeo">2. Współrzędne Geograficzne</Label>
          <Input 
            id="wspolrzedneGeo" 
            value={data.wspolrzedneGeo} 
            onChange={e => updateData({ wspolrzedneGeo: e.target.value })} 
            placeholder="Szerokość, Długość (np. 50.2649, 19.0238)"
            className="font-mono text-sm"
          />
        </div>
      </div>

      {/* 3. Pre-extinguished checkbox */}
      <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded-md border border-gray-150 shadow-sm">
        <Checkbox 
          id="ugaszonoBezJednostek" 
          checked={data.ugaszonoBezJednostek}
          onChange={e => updateData({ ugaszonoBezJednostek: e.target.checked })}
        />
        <Label htmlFor="ugaszonoBezJednostek" className="cursor-pointer font-medium text-gray-700">
          3. Ugaszono lub zlikwidowano zagrożenie bez udziału jednostek ochrony ppoż.
        </Label>
      </div>

      {/* 4. Type & Size */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">4. Rodzaj Zdarzenia</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Typ zdarzenia</Label>
            <Select 
              value={data.rodzajZdarzenia} 
              onChange={e => updateData({ rodzajZdarzenia: e.target.value as any, wielkoscZdarzenia: '' })}
            >
              <option value="">-- Wybierz --</option>
              <option value="POŻAR">Pożar</option>
              <option value="MIEJSCOWE ZAGROŻENIE">Miejscowe Zagrożenie</option>
              <option value="ALARM FAŁSZYWY">Alarm Fałszywy</option>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Wielkość zdarzenia</Label>
            <Select 
              value={data.wielkoscZdarzenia} 
              onChange={e => updateData({ wielkoscZdarzenia: e.target.value as any })}
              disabled={!data.rodzajZdarzenia || data.rodzajZdarzenia === 'ALARM FAŁSZYWY'}
              className="disabled:bg-gray-100"
            >
              <option value="">-- Wybierz --</option>
              {data.rodzajZdarzenia === 'POŻAR' && (
                <>
                  <option value="Mały">Mały</option>
                  <option value="Średni">Średni</option>
                  <option value="Duży">Duży</option>
                  <option value="Bardzo duży">Bardzo duży</option>
                </>
              )}
              {data.rodzajZdarzenia === 'MIEJSCOWE ZAGROŻENIE' && (
                <>
                  <option value="Lokalne">Lokalne</option>
                  <option value="Średnie">Średnie</option>
                  <option value="Duże">Duże</option>
                  <option value="Gigantyczne">Gigantyczne lub Klęska żywiołowa</option>
                </>
              )}
            </Select>
          </div>
        </div>
      </div>

      {/* 5. Address Details with verification buttons */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="font-semibold text-gray-900 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-red-600" />
            5. Adres Zdarzenia
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSetKatowice}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors font-medium border"
            >
              Ustaw m. Katowice
            </button>
            <button
              type="button"
              onClick={handleCheckAddress}
              disabled={isValidating}
              className="text-xs bg-red-700 hover:bg-red-600 disabled:bg-gray-300 text-white px-2 py-1 rounded transition-colors font-medium flex items-center gap-1"
            >
              {isValidating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                'Sprawdź poprawność'
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-2"><Label>Województwo</Label><Input value={data.wojewodztwo} onChange={e => updateData({wojewodztwo: e.target.value})} /></div>
          <div className="space-y-2"><Label>Powiat</Label><Input value={data.powiat} onChange={e => updateData({powiat: e.target.value})} /></div>
          <div className="space-y-2"><Label>Gmina</Label><Input value={data.gmina} onChange={e => updateData({gmina: e.target.value})} /></div>
          <div className="space-y-2 md:col-span-2"><Label>Miejscowość</Label><Input value={data.miejscowosc} onChange={e => updateData({miejscowosc: e.target.value})} /></div>
          
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center justify-between">
              <Label>Ulica</Label>
              {validationStatus === 'VALID' && (
                <span className="text-[10px] text-green-600 font-bold flex items-center gap-0.5">
                  <CheckCircle className="w-3 h-3" /> Adres zweryfikowany (OSM OK)
                </span>
              )}
              {validationStatus === 'INVALID' && (
                <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5" title="Możesz zostawić np. drogę krajową DK86">
                  <AlertCircle className="w-3 h-3" /> Ręczny wpis (np. DK86)
                </span>
              )}
            </div>
            <Input value={data.ulica} onChange={e => { updateData({ulica: e.target.value}); setValidationStatus('IDLE'); }} placeholder="np. Bracka lub DK86" />
          </div>
          <div className="space-y-2"><Label>Nr domu</Label><Input value={data.nrDomu} onChange={e => { updateData({nrDomu: e.target.value}); setValidationStatus('IDLE'); }} /></div>
          <div className="space-y-2"><Label>Nr lokalu</Label><Input value={data.nrLokalu} onChange={e => updateData({nrLokalu: e.target.value})} /></div>
        </div>
      </div>

      {/* 6-9. Obiekt & Właściciel */}
      <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
        <h3 className="font-semibold text-gray-900 border-b pb-2">Obiekt i Właściciel</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>6. Obiekt</Label>
            <Input value={data.obiekt} onChange={e => updateData({obiekt: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>7. Właściciel lub użytkownik</Label>
            <Input value={data.wlasciciel} onChange={e => updateData({wlasciciel: e.target.value})} />
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-2"><Label>8. Kod Obiektu</Label><Input value={data.kodObiektu} onChange={e => updateData({kodObiektu: e.target.value})} /></div>
          <div className="space-y-2"><Label>Kod dodatkowy obiektu</Label><Input value={data.kodDodatkowyObiektu} onChange={e => updateData({kodDodatkowyObiektu: e.target.value})} /></div>
          <div className="space-y-2"><Label>9. Kod Właściciela</Label><Input value={data.kodWlasciciela} onChange={e => updateData({kodWlasciciela: e.target.value})} /></div>
          <div className="space-y-2"><Label>Dodatkowy kod wł.</Label><Input value={data.kodDodatkowyWlasciciela} onChange={e => updateData({kodDodatkowyWlasciciela: e.target.value})} /></div>
        </div>
      </div>

      {/* Dispatch Target Selector for KDR */}
      <div className="space-y-4 border border-red-200 p-4 rounded-md bg-red-50/30 shadow-sm">
        <h3 className="font-bold text-red-800 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4" />
          Dyspozycja Raportu do Punktu Alarmowego (PA JRG)
        </h3>
        <p className="text-xs text-gray-600">
          Wybierz docelową Jednostkę Ratowniczo-Gaśniczą w Katowicach, do której ma trafić ten raport w celu nadania meldunku i czasu wyjazdów.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-red-950 font-semibold">Docelowe JRG Katowice</Label>
            <Select 
              value={data.destinationPA}
              onChange={e => updateData({ destinationPA: e.target.value as any })}
              className="bg-white border-red-300 focus:ring-red-600"
            >
              <option value="">-- Wybierz JRG --</option>
              <option value="JRG_1">Katowice JRG-1 (Centrum)</option>
              <option value="JRG_2">Katowice JRG-2 (Szopienice)</option>
              <option value="JRG_3">Katowice JRG-3 (Kostuchna)</option>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Wydziel OSP (Bufor pomocniczy)</Label>
            <Select 
              value={data.assignedOSP}
              onChange={e => updateData({ assignedOSP: e.target.value as any })}
              className="bg-white"
            >
              <option value="">-- Brak OSP / Tylko JRG --</option>
              <option value="OSP_SZOPIENICE">OSP Katowice-Szopienice</option>
              <option value="OSP_KOSTUCHNA">OSP Katowice-Kostuchna</option>
            </Select>
          </div>
        </div>
      </div>

    </div>
  );
}
