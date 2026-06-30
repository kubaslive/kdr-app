export interface ZastepInfo {
  id: string;
  name: string;
  type: string; // e.g. GBA, GCBA, SLRr, SD, SCH
  station: string; // e.g. JRG 1, JRG 2, JRG 3, OSP Szopienice, OSP Kostuchna
}

export const PRESET_ZASTEPY: ZastepInfo[] = [
  // JRG 1 Katowice
  { id: 'SF_329_41', name: 'SF 329-41', type: 'GBA', station: 'JRG 1 Katowice' },
  { id: 'SF_329_42', name: 'SF 329-42', type: 'GCBA', station: 'JRG 1 Katowice' },
  { id: 'SF_329_90', name: 'SF 329-90', type: 'SLRr', station: 'JRG 1 Katowice' },

  // JRG 2 Katowice (Szopienice)
  { id: 'SF_322_21', name: 'SF 322-21', type: 'GBA', station: 'JRG 2 Katowice' },
  { id: 'SF_322_25', name: 'SF 322-25', type: 'GCBA', station: 'JRG 2 Katowice' },
  { id: 'SF_322_51', name: 'SF 322-51', type: 'SD-37', station: 'JRG 2 Katowice' },

  // JRG 3 Katowice (Kostuchna)
  { id: 'SF_323_21', name: 'SF 323-21', type: 'GBA', station: 'JRG 3 Katowice' },
  { id: 'SF_323_22', name: 'SF 323-22', type: 'GBA', station: 'JRG 3 Katowice' },
  { id: 'SF_323_53', name: 'SF 323-53', type: 'SCH-40', station: 'JRG 3 Katowice' },

  // OSP Katowice-Szopienice
  { id: 'SF_339_81', name: 'SF 339-81', type: 'GBA', station: 'OSP Katowice-Szopienice' },
  { id: 'SF_339_82', name: 'SF 339-82', type: 'GCBA', station: 'OSP Katowice-Szopienice' },

  // OSP Katowice-Kostuchna
  { id: 'SF_337_85', name: 'SF 337-85', type: 'GBA', station: 'OSP Katowice-Kostuchna' }
];
