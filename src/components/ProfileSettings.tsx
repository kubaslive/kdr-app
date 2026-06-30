import { useState } from 'react';
import { UserRole } from '../App';
import { User, Shield, Radio, Key, Save, X } from 'lucide-react';
import { Select, Label } from './ui';

interface Props {
  email: string;
  currentRole: UserRole;
  currentStation: string;
  onSave: (role: UserRole, station: string) => void;
  onClose: () => void;
}

export function ProfileSettings({ email, currentRole, currentStation, onSave, onClose }: Props) {
  const [role, setRole] = useState<UserRole>(currentRole);
  const [station, setStation] = useState<string>(currentStation || '');

  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);
    // Set matching default station for ease of use
    if (selectedRole === 'PA_JRG_1') setStation('Katowice JRG-1 (Centrum)');
    else if (selectedRole === 'PA_JRG_2') setStation('Katowice JRG-2 (Szopienice)');
    else if (selectedRole === 'PA_JRG_3') setStation('Katowice JRG-3 (Kostuchna)');
    else if (selectedRole === 'OSP') setStation('OSP Katowice-Szopienice');
    else setStation('JRG Katowice (KDR)');
  };

  const handleSave = () => {
    onSave(role, station);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-800 bg-gray-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-500" />
            <h3 className="font-bold text-white tracking-wide">Ustawienia Profilu Urządzenia</h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-white hover:bg-gray-800 p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* User Account Info */}
          <div className="flex items-center gap-3 bg-gray-950 p-3 rounded-lg border border-gray-850">
            <div className="w-10 h-10 rounded-full bg-red-950/50 border border-red-900 flex items-center justify-center text-red-400 font-bold font-mono">
              {email[0].toUpperCase()}
            </div>
            <div className="truncate">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Połączone konto</span>
              <span className="text-sm font-semibold text-gray-300 truncate block">{email}</span>
            </div>
          </div>

          {/* Role Choice */}
          <div className="space-y-2">
            <Label>1. Wybierz rolę operacyjną urządzenia</Label>
            <Select 
              value={role} 
              onChange={e => handleRoleChange(e.target.value as UserRole)}
              className="bg-gray-950 border-gray-800 focus:ring-red-600 focus:border-red-600"
            >
              <option value="KDR">Dowódca KDR (Praca w terenie)</option>
              <option value="PA_JRG_1">Dyspozytor PA JRG 1 (Centrum)</option>
              <option value="PA_JRG_2">Dyspozytor PA JRG 2 (Szopienice)</option>
              <option value="PA_JRG_3">Dyspozytor PA JRG 3 (Kostuchna)</option>
              <option value="OSP">Punkt Alarmowy OSP (Jednostka ochotnicza)</option>
            </Select>
            <p className="text-[10px] text-gray-500">
              Ustawienie roli decyduje o tym, jakie zdarzenia widzisz w buforze oraz jakie uprawnienia edycji czasów posiadasz.
            </p>
          </div>

          {/* Station/Description Choice */}
          <div className="space-y-2">
            <Label>2. Nazwa stacji / posterunku</Label>
            <input 
              type="text"
              value={station}
              onChange={e => setStation(e.target.value)}
              placeholder="np. KM PSP Katowice JRG-1"
              className="flex h-10 w-full rounded-md border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 font-medium"
            />
            <p className="text-[10px] text-gray-500">
              Nazwa posterunku będzie automatycznie logowana w historii dziennika działań przy każdej Twojej edycji karty.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-950 border-t border-gray-800 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white bg-transparent hover:bg-gray-900 border border-gray-800 rounded transition-colors"
          >
            Anuluj
          </button>
          
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-650 rounded transition-colors shadow-lg"
          >
            <Save className="w-3.5 h-3.5" />
            Zapisz Profil
          </button>
        </div>

      </div>
    </div>
  );
}
