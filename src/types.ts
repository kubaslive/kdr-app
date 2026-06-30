export interface FormState {
  status: 'ZGŁOSZENIE' | 'WYJAZD' | 'NA MIEJSCU' | 'LOKALIZACJA' | 'LIKWIDACJA' | 'POWRÓT' | 'ZAKOŃCZONE' | '';
  
  // Workflow fields
  destinationPA: 'JRG_1' | 'JRG_2' | 'JRG_3' | '';
  assignedOSP: 'OSP_SZOPIENICE' | 'OSP_KOSTUCHNA' | '';
  paProcessed: boolean;
  zastepySelected: string[];
  
  // 1-3
  numerEwid: string;
  wspolrzedneGeo: string;
  ugaszonoBezJednostek: boolean;
  
  // 4
  rodzajZdarzenia: 'POŻAR' | 'MIEJSCOWE ZAGROŻENIE' | 'ALARM FAŁSZYWY' | '';
  wielkoscZdarzenia: 'Mały' | 'Średni' | 'Duży' | 'Bardzo duży' | 'Lokalne' | 'Średnie' | 'Duże' | 'Gigantyczne' | '';
  rodzajZagrozeniaPoar: string;
  rodzajZagrozeniaMiejscowe: string;

  // 5-9 Adres i Obiekt
  wojewodztwo: string;
  powiat: string;
  gmina: string;
  miejscowosc: string;
  ulica: string;
  nrDomu: string;
  nrLokalu: string;
  obiekt: string;
  wlasciciel: string;
  kodObiektu: string;
  kodDodatkowyObiektu: string;
  kodWlasciciela: string;
  kodDodatkowyWlasciciela: string;

  // 10-13 Czasy
  dataZauwazenia: string;
  godzinaZauwazenia: string;
  dataLokalizacji: string;
  godzinaLokalizacji: string;
  dataZakonczenia: string;
  godzinaZakonczenia: string;
  pierwszyPodmiotPrzybyłPo: string; // km
  
  zauwazeniePrzez: string;
  zgloszonoZdarzenie: string;

  // Czasy operacyjne (statusy)
  czasZgloszenia: string;
  czasAlarmu: string;
  czasPrzybycia: string;
  czasLokalizacji: string;
  czasLikwidacji: string;
  czasPowrotu: string;

  // 14 Siły i środki
  pojazdyJRG: string;
  osobyJRG: string;
  pojazdyOSP_KSRG: string;
  osobyOSP_KSRG: string;
  
  // 16 Rodzaj prowadzonych działań ratowniczych (multiple select or string for now)
  dzialaniaRatownicze: string;
  
  // 17 Sprzęt
  sprzetPodrecznyGasz: boolean;
  sprzetPodrecznyBurz: boolean;
  pompySzlamowe: boolean;
  pompyPozarnicze: boolean;
  aparatyOchronyDrogOds: boolean;
  drabinyPrzenosne: boolean;
  drabinyMechaniczne: boolean;
  zestawyOpatrunkowe: boolean;

  // 33 Opis i dodatkowe pola KDR
  powierzchniaZdarzenia: string;
  przekazanieMiejsca: string;
  inneSluzbyText: string;
  opisZdarzenia: string;
  przybyliNaMiejsce: string;
  ulegloZniszczeniu: string;
  warunkiAtmosferyczne: string;
  uwagiKDR: string;

  // Poszkodowani (Tabela z IZZ)
  ranniDorosli: string;
  ranniDzieci: string;
  ranniStrazacy: string;
  smiercDorosli: string;
  smiercDzieci: string;
  smiercStrazacy: string;

  // 36
  sporzadzil: string;

  // Notification fields
  lastUpdatedBy: 'KDR' | 'PA_JRG_1' | 'PA_JRG_2' | 'PA_JRG_3' | 'OSP' | '';
  lastUpdateTimestamp: number;
  activityLog?: ActivityLogEntry[];
}

export interface ActivityLogEntry {
  timestamp: number;
  text: string;
  role: string;
  userEmail: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'KDR' | 'PA_JRG_1' | 'PA_JRG_2' | 'PA_JRG_3' | 'OSP';
  station: string;
  updatedAt?: any;
}

export const initialFormState: FormState = {
  status: 'ZGŁOSZENIE',
  destinationPA: '',
  assignedOSP: '',
  paProcessed: false,
  zastepySelected: [],
  
  numerEwid: '',
  wspolrzedneGeo: '',
  ugaszonoBezJednostek: false,
  
  rodzajZdarzenia: '',
  wielkoscZdarzenia: '',
  rodzajZagrozeniaPoar: '',
  rodzajZagrozeniaMiejscowe: '',

  wojewodztwo: 'Śląskie',
  powiat: 'Katowice',
  gmina: 'Katowice',
  miejscowosc: 'Katowice',
  ulica: '',
  nrDomu: '',
  nrLokalu: '',
  obiekt: '',
  wlasciciel: '',
  kodObiektu: '',
  kodDodatkowyObiektu: '',
  kodWlasciciela: '',
  kodDodatkowyWlasciciela: '',

  dataZauwazenia: '',
  godzinaZauwazenia: '',
  dataLokalizacji: '',
  godzinaLokalizacji: '',
  dataZakonczenia: '',
  godzinaZakonczenia: '',
  pierwszyPodmiotPrzybyłPo: '',

  zauwazeniePrzez: '',
  zgloszonoZdarzenie: '',

  czasZgloszenia: '',
  czasAlarmu: '',
  czasPrzybycia: '',
  czasLokalizacji: '',
  czasLikwidacji: '',
  czasPowrotu: '',

  pojazdyJRG: '',
  osobyJRG: '',
  pojazdyOSP_KSRG: '',
  osobyOSP_KSRG: '',

  dzialaniaRatownicze: '',
  
  sprzetPodrecznyGasz: false,
  sprzetPodrecznyBurz: false,
  pompySzlamowe: false,
  pompyPozarnicze: false,
  aparatyOchronyDrogOds: false,
  drabinyPrzenosne: false,
  drabinyMechaniczne: false,
  zestawyOpatrunkowe: false,

  powierzchniaZdarzenia: '',
  przekazanieMiejsca: '',
  inneSluzbyText: '',
  opisZdarzenia: '',
  przybyliNaMiejsce: '',
  ulegloZniszczeniu: '',
  warunkiAtmosferyczne: '',
  uwagiKDR: '',

  ranniDorosli: '0',
  ranniDzieci: '0',
  ranniStrazacy: '0',
  smiercDorosli: '0',
  smiercDzieci: '0',
  smiercStrazacy: '0',
  
  sporzadzil: '',

  lastUpdatedBy: '',
  lastUpdateTimestamp: 0,
  activityLog: []
};
