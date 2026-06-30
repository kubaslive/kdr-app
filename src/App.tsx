import { useState, useEffect, useRef } from 'react';
import { FormState, initialFormState } from './types';
import { Sidebar, TabId } from './components/Sidebar';
import { Section1_General } from './components/sections/Section1_General';
import { Section2_Times } from './components/sections/Section2_Times';
import { Section3_ForcesAndDesc } from './components/sections/Section3_ForcesAndDesc';
import { Section4_Operations } from './components/sections/Section4_Operations';
import { MapPanel } from './components/MapPanel';
import { IncidentList, IncidentListItem } from './components/IncidentList';
import { IncidentActivityLog } from './components/IncidentActivityLog';
import { ProfileSettings } from './components/ProfileSettings';
import { Download, LogIn, LogOut, ShieldAlert, Radio, User as UserIcon, Plus, List, Map as MapIcon, BellRing, Printer, FileCode } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { signInWithPopup, signInWithRedirect, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

export type UserRole = 'KDR' | 'PA_JRG_1' | 'PA_JRG_2' | 'PA_JRG_3' | 'OSP';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [user, setUser] = useState<User | null>(null);
  
  // Workspace controls (visibility toggles)
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);

  // Real-time lists
  const [incidents, setIncidents] = useState<IncidentListItem[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>('local_incident');
  
  // Profiles and Roles settings state
  const [role, setRole] = useState<UserRole>('KDR');
  const [station, setStation] = useState<string>('JRG Katowice (KDR)');
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Notification trigger states
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const lastAlertTimestampRef = useRef<number>(0);

  // Load local form state on start as fallback
  const [formData, setFormData] = useState<FormState>(() => {
    try {
      const saved = localStorage.getItem('kdr_form_state');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load local state', e);
    }
    return { ...initialFormState, numerEwid: 'Zdarzenie Lokalne' };
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Responsive defaults: hide sidebar & map on mobile/tablet viewports initially
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setShowSidebar(false);
      setShowMap(false);
    }
  }, []);

  // Authentication observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Sync user profile from Firestore in real-time
  useEffect(() => {
    if (!user) {
      setRole('KDR');
      setStation('JRG Katowice (KDR)');
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userDocRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.role) setRole(data.role);
        if (data.station) setStation(data.station);
      } else {
        // Document does not exist, initialize it
        try {
          await setDoc(userDocRef, {
            uid: user.uid,
            email: user.email,
            role: 'KDR',
            station: 'JRG Katowice (KDR)',
            updatedAt: serverTimestamp()
          });
          setRole('KDR');
          setStation('JRG Katowice (KDR)');
        } catch (e) {
          console.error('Failed to initialize user profile:', e);
        }
      }
    }, (error) => {
      console.error('Failed to sync user profile:', error);
    });

    return () => unsubscribe();
  }, [user]);

  // Play synthetic pager beep sound using Web Audio API
  const playPagerSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Tone 1: 880Hz (A5)
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.15);
      
      // Tone 2: 1046.5Hz (C6) starting after Tone 1
      setTimeout(() => {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1046.5, audioCtx.currentTime);
        gain2.gain.setValueAtTime(0.08, audioCtx.currentTime);
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.25);
      }, 150);
    } catch (e) {
      console.error('Audio context failed', e);
    }
  };

  // Trigger alert banner and pager beep when JRG updates KDR incident card
  useEffect(() => {
    if (
      role === 'KDR' && 
      formData && 
      formData.lastUpdatedBy?.startsWith('PA_JRG') && 
      formData.lastUpdateTimestamp > lastAlertTimestampRef.current
    ) {
      lastAlertTimestampRef.current = formData.lastUpdateTimestamp;
      
      // Trigger alerts
      setAlertMessage(`🚨 Otrzymano meldunek oraz zatwierdzenie od ${formData.lastUpdatedBy.replace('PA_', '')}! (Meldunek: ${formData.numerEwid})`);
      playPagerSound();

      // Dismiss automatically after 8 seconds
      const timer = setTimeout(() => setAlertMessage(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [formData, role]);

  // Switch between Offline Mode and Online Mode
  useEffect(() => {
    if (user) {
      setSelectedIncidentId(null);
    } else {
      setSelectedIncidentId('local_incident');
      try {
        const saved = localStorage.getItem('kdr_form_state');
        if (saved) setFormData(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, [user]);

  // Sync active incident list from Firestore (Online Mode only)
  useEffect(() => {
    if (!user) {
      const localItem: IncidentListItem = {
        id: 'local_incident',
        numerEwid: formData.numerEwid || 'Zdarzenie Lokalne',
        miejscowosc: formData.miejscowosc || 'Katowice',
        ulica: formData.ulica || '',
        status: formData.status || 'ZGŁOSZENIE',
        rodzajZdarzenia: formData.rodzajZdarzenia || '',
        destinationPA: formData.destinationPA,
        assignedOSP: formData.assignedOSP,
        paProcessed: formData.paProcessed,
        zastepySelected: formData.zastepySelected
      };
      setIncidents([localItem]);
      return;
    }

    const q = query(
      collection(db, 'incidents'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: IncidentListItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          numerEwid: data.numerEwid || '',
          miejscowosc: data.miejscowosc || '',
          ulica: data.ulica || '',
          status: data.status || 'ZGŁOSZENIE',
          rodzajZdarzenia: data.rodzajZdarzenia || '',
          destinationPA: data.destinationPA || '',
          assignedOSP: data.assignedOSP || '',
          paProcessed: !!data.paProcessed,
          zastepySelected: data.zastepySelected || []
        });
      });
      setIncidents(list);
      
      if (list.length > 0 && !selectedIncidentId) {
        setSelectedIncidentId(list[0].id);
      }
    }, (error) => {
      console.error('Failed to sync incidents list:', error);
    });

    return () => unsubscribe();
  }, [user, formData.numerEwid, formData.miejscowosc, formData.ulica, formData.status, formData.rodzajZdarzenia, formData.destinationPA, formData.assignedOSP, formData.paProcessed, formData.zastepySelected]);

  // Sync selected incident details from Firestore (Online Mode only)
  useEffect(() => {
    if (!user || !selectedIncidentId || selectedIncidentId === 'local_incident') {
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'incidents', selectedIncidentId), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as FormState;
        
        // OPTIMIZATION: Only update state if data fields are actually different
        // This prevents cursor jumping and typing delays in React forms
        setFormData(prev => {
          let hasChanged = false;
          for (const key in data) {
            if (data[key] !== prev[key as keyof FormState]) {
              hasChanged = true;
              break;
            }
          }
          return hasChanged ? data : prev;
        });
      }
    }, (error) => {
      console.error('Failed to sync incident details:', error);
    });

    return () => unsubscribe();
  }, [selectedIncidentId, user]);

  // Local data updater (updates state and schedules Firestore or LocalStorage save)
  const updateData = (fields: Partial<FormState>) => {
    const email = user ? user.email || 'anonim' : 'KDR (Lokalnie)';
    const logs: string[] = [];

    // Automatically check what changed and generate a tactical activity log entry
    if (fields.rodzajZdarzenia !== undefined && fields.rodzajZdarzenia !== formData.rodzajZdarzenia) {
      logs.push(`Zmieniono rodzaj zdarzenia na: ${fields.rodzajZdarzenia || 'brak'}`);
    }
    if (fields.wielkoscZdarzenia !== undefined && fields.wielkoscZdarzenia !== formData.wielkoscZdarzenia) {
      logs.push(`Zmieniono wielkość zdarzenia na: ${fields.wielkoscZdarzenia || 'brak'}`);
    }
    if (fields.ulica !== undefined && fields.ulica !== formData.ulica) {
      logs.push(`Zaktualizowano adres (ulica): ${fields.ulica || 'brak'}`);
    }
    if (fields.destinationPA !== undefined && fields.destinationPA !== formData.destinationPA) {
      logs.push(`Skierowano raport do: ${fields.destinationPA.replace('_', ' ')}`);
    }
    if (fields.assignedOSP !== undefined && fields.assignedOSP !== formData.assignedOSP) {
      logs.push(`Przypisano OSP pomocnicze: ${fields.assignedOSP.replace('_', ' ')}`);
    }
    if (fields.numerEwid !== undefined && fields.numerEwid !== formData.numerEwid) {
      logs.push(`Nadano numer meldunku: ${fields.numerEwid}`);
    }
    if (fields.zastepySelected !== undefined) {
      const prev = formData.zastepySelected || [];
      const added = fields.zastepySelected.filter(v => !prev.includes(v));
      const removed = prev.filter(v => !fields.zastepySelected!.includes(v));
      if (added.length > 0) logs.push(`Zadysponowano zastęp: ${added.join(', ')}`);
      if (removed.length > 0) logs.push(`Odsłano zastęp: ${removed.join(', ')}`);
    }
    if (fields.status !== undefined && fields.status !== formData.status) {
      logs.push(`Zmieniono status zdarzenia na: ${fields.status}`);
    }

    const updatedFields = { ...fields };
    if (logs.length > 0) {
      const newEntries = logs.map(text => ({
        timestamp: Date.now(),
        text,
        role: role === 'KDR' ? 'KDR' : role,
        userEmail: email
      }));
      updatedFields.activityLog = [...(formData.activityLog || []), ...newEntries];
    }

    // 1. Update local state immediately for lag-free typing
    setFormData(prev => ({ ...prev, ...updatedFields }));
    setIsSaved(false);

    // 2. Offline Mode: save to localStorage
    if (!user || selectedIncidentId === 'local_incident') {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        localStorage.setItem('kdr_form_state', JSON.stringify({ ...formData, ...updatedFields }));
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 1500);
      }, 500);
    }
    // 3. Online Mode: schedule writing changes to Firestore
    else if (selectedIncidentId && user) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      
      saveTimerRef.current = setTimeout(async () => {
        setIsSaving(true);
        try {
          const docRef = doc(db, 'incidents', selectedIncidentId);
          await setDoc(docRef, {
            ...updatedFields,
            userId: user.uid,
            lastUpdatedBy: role === 'KDR' ? 'KDR' : role,
            lastUpdateTimestamp: Date.now(),
            updatedAt: serverTimestamp()
          }, { merge: true });
          setIsSaved(true);
          setTimeout(() => setIsSaved(false), 1500);
        } catch (error) {
          console.error("Error auto-saving field update:", error);
        } finally {
          setIsSaving(false);
        }
      }, 500); // 500ms debounce
    }
  };

  // PA JRG approves the incident, assigns prefix/index, logs, and notifies KDR
  const handleApproveIncident = async () => {
    if (!user || !selectedIncidentId || selectedIncidentId === 'local_incident') {
      alert('Tylko zalogowani użytkownicy PA mogą zatwierdzić meldunek w chmurze.');
      return;
    }

    if (!formData.numerEwid.trim()) {
      alert('Przed zatwierdzeniem musisz uzupełnić numer meldunku!');
      return;
    }

    setIsSaving(true);
    try {
      const docRef = doc(db, 'incidents', selectedIncidentId);
      const prevLogs = formData.activityLog || [];
      const approveEntry = {
        timestamp: Date.now(),
        text: `Zatwierdzono meldunek i czasy zdarzenia. Nadany numer ewidencyjny: ${formData.numerEwid}`,
        role: role,
        userEmail: user.email || 'anonim'
      };

      await setDoc(docRef, {
        paProcessed: true,
        lastUpdatedBy: role,
        lastUpdateTimestamp: Date.now(),
        activityLog: [...prevLogs, approveEntry],
        updatedAt: serverTimestamp()
      }, { merge: true });
      alert('Zdarzenie zatwierdzone pomyślnie. KDR został powiadomiony.');
    } catch (e) {
      console.error(e);
      alert('Błąd podczas zatwierdzania zdarzenia.');
    } finally {
      setIsSaving(false);
    }
  };

  // Save profile settings callback
  const handleSaveProfile = async (newRole: UserRole, newStation: string) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, {
        uid: user.uid,
        email: user.email,
        role: newRole,
        station: newStation,
        updatedAt: serverTimestamp()
      });
      setRole(newRole);
      setStation(newStation);
      setShowProfileModal(false);
    } catch (e) {
      console.error(e);
      alert('Nie udało się zapisać profilu w chmurze.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account'
    });

    const isMobileOrTablet = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 1024;

    if (isMobileOrTablet) {
      try {
        await signInWithRedirect(auth, provider);
      } catch (error) {
        console.error('Error signing in with redirect', error);
        alert('Błąd przekierowania do logowania.');
      }
    } else {
      try {
        await signInWithPopup(auth, provider);
      } catch (error: any) {
        console.error('Error signing in with popup', error);
        if (error.code === 'auth/popup-blocked') {
          try {
            await signInWithRedirect(auth, provider);
          } catch (reError) {
            console.error('Error redirecting', reError);
          }
        } else {
          alert('Błąd logowania: ' + (error.message || 'nieznany błąd'));
        }
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  const handleCreateIncident = async () => {
    if (!user) return;
    
    try {
      const uniqueId = `meld_${Date.now()}`;
      const newIncident: FormState = {
        ...initialFormState,
        status: 'ZGŁOSZENIE',
        numerEwid: '',
        dataZauwazenia: new Date().toISOString().split('T')[0],
        godzinaZauwazenia: new Date().toTimeString().split(' ')[0].substring(0, 5),
        czasZgloszenia: `${new Date().toISOString().split('T')[0]} o ${new Date().toTimeString().split(' ')[0].substring(0, 5)}`,
        activityLog: [{
          timestamp: Date.now(),
          text: 'Utworzono nową kartę zdarzenia.',
          role: 'KDR',
          userEmail: user.email || 'anonim'
        }]
      };

      await setDoc(doc(db, 'incidents', uniqueId), {
        ...newIncident,
        userId: user.uid,
        createdAt: serverTimestamp()
      });

      setSelectedIncidentId(uniqueId);
    } catch (error) {
      console.error('Error creating new incident:', error);
      alert('Nie udało się utworzyć nowego zdarzenia.');
    }
  };

  const handleResetLocal = () => {
    if (confirm('Czy na pewno chcesz zresetować dane formularza offline?')) {
      const resetState: FormState = {
        ...initialFormState,
        numerEwid: 'Zdarzenie Lokalne'
      };
      setFormData(resetState);
      localStorage.setItem('kdr_form_state', JSON.stringify(resetState));
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(formData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `IZZ_${formData.numerEwid || 'nowe'}.json`);
    dlAnchorElem.click();
  };

  // Generate XML matching official SWD PSP structure
  const handleExportXML = () => {
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<InformacjaZeZdarzenia>
  <Naglowek>
    <NumerEwidencyjny>${formData.numerEwid}</NumerEwidencyjny>
    <Status>${formData.status}</Status>
    <Wojewodztwo>${formData.wojewodztwo}</Wojewodztwo>
    <Powiat>${formData.powiat}</Powiat>
    <Gmina>${formData.gmina}</Gmina>
    <Miejscowosc>${formData.miejscowosc}</Miejscowosc>
    <Ulica>${formData.ulica}</Ulica>
    <NrDomu>${formData.nrDomu}</NrDomu>
    <NrLokalu>${formData.nrLokalu}</NrLokalu>
  </Naglowek>
  <Zdarzenie>
    <Rodzaj>${formData.rodzajZdarzenia}</Rodzaj>
    <Wielkosc>${formData.wielkoscZdarzenia}</Wielkosc>
    <WspolrzedneGeograficzne>${formData.wspolrzedneGeo}</WspolrzedneGeograficzne>
    <Powierzchnia>${formData.powierzchniaZdarzenia || '0'}</Powierzchnia>
  </Zdarzenie>
  <Czasy>
    <Zgloszenie>${formData.czasZgloszenia}</Zgloszenie>
    <Alarmowanie>${formData.czasAlarmu}</Alarmowanie>
    <Przybycie>${formData.czasPrzybycia}</Przybycie>
    <Lokalizacja>${formData.czasLokalizacji}</Lokalizacja>
    <Likwidacja>${formData.czasLikwidacji}</Likwidacja>
    <Powrot>${formData.czasPowrotu}</Powrot>
  </Czasy>
  <SilyISrodki>
    <Zastepy>${(formData.zastepySelected || []).join(', ')}</Zastepy>
    <PojazdyJRG>${formData.pojazdyJRG}</PojazdyJRG>
    <OsobyJRG>${formData.osobyJRG}</OsobyJRG>
    <PojazdyOSP>${formData.pojazdyOSP_KSRG}</PojazdyOSP>
    <OsobyOSP>${formData.osobyOSP_KSRG}</OsobyOSP>
    <UzytySprzet>
      <SprzetGasz>${formData.sprzetPodrecznyGasz}</SprzetGasz>
      <SprzetBurz>${formData.sprzetPodrecznyBurz}</SprzetBurz>
      <PompySzlam>${formData.pompySzlamowe}</PompySzlam>
      <PompyPoz>${formData.pompyPozarnicze}</PompyPoz>
      <AparatyOD>${formData.aparatyOchronyDrogOds}</AparatyOD>
    </UzytySprzet>
  </SilyISrodki>
  <Poszkodowani>
    <Ranni>
      <Dorosli>${formData.ranniDorosli}</Dorosli>
      <Dzieci>${formData.ranniDzieci}</Dzieci>
      <Strazacy>${formData.ranniStrazacy}</Strazacy>
    </Ranni>
    <Smierc>
      <Dorosli>${formData.smiercDorosli}</Dorosli>
      <Dzieci>${formData.smiercDzieci}</Dzieci>
      <Strazacy>${formData.smiercStrazacy}</Strazacy>
    </Smierc>
  </Poszkodowani>
  <Opisy>
    <OpisDzialan>${formData.opisZdarzenia}</OpisDzialan>
    <PrzybyliNaMiejsce>${formData.przybyliNaMiejsce}</PrzybyliNaMiejsce>
    <UlegloZniszczeniu>${formData.ulegloZniszczeniu}</UlegloZniszczeniu>
    <PrzekazanieMiejsca>${formData.przekazanieMiejsca}</PrzekazanieMiejsca>
    <InneSluzby>${formData.inneSluzbyText}</InneSluzby>
    <WarunkiAtmosferyczne>${formData.warunkiAtmosferyczne}</WarunkiAtmosferyczne>
  </Opisy>
  <Metadane>
    <Sporzadzil>${formData.sporzadzil}</Sporzadzil>
  </Metadane>
</InformacjaZeZdarzenia>`;

    const blob = new Blob([xmlContent], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", url);
    dlAnchorElem.setAttribute("download", `IZZ_${formData.numerEwid || 'nowe'}.xml`);
    dlAnchorElem.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-gray-950 text-gray-100 font-sans">
      
      {/* Visual notification banner for KDR */}
      {alertMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-900 border-2 border-red-500 text-white py-3 px-6 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-bounce">
          <BellRing className="w-6 h-6 text-red-300 animate-pulse" />
          <span className="text-sm font-bold tracking-wide">{alertMessage}</span>
          <button onClick={() => setAlertMessage(null)} className="text-xs hover:text-red-300 font-bold ml-2">Zamknij</button>
        </div>
      )}

      {/* Profile Settings popup modal */}
      {showProfileModal && user && (
        <ProfileSettings
          email={user.email || ''}
          currentRole={role}
          currentStation={station}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* 1. Left Sidebar: Incidents list and user session */}
      {showSidebar && (
        <div className="flex flex-col h-full bg-gray-900 border-r border-gray-850 shrink-0 w-full md:w-80 z-20 print:hidden">
          
          {/* Title / Brand */}
          <div className="p-4 border-b border-gray-850 bg-gray-950 flex items-center gap-3">
            <Radio className="w-6 h-6 text-red-500 animate-pulse" />
            <div>
              <h1 className="text-md font-bold tracking-wide text-white">KARTA ZDARZENIA</h1>
              <span className="text-[10px] text-red-500 font-mono tracking-widest font-bold">SWD-KDR CONNECT</span>
            </div>
          </div>

          {/* User Role status tag */}
          <div className="p-3 bg-gray-950/40 border-b border-gray-850/60 flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Twoja Rola</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
              role === 'KDR' ? 'bg-red-950/50 text-red-400 border-red-900' :
              role === 'OSP' ? 'bg-blue-950/50 text-blue-400 border-blue-900' :
              'bg-amber-950/50 text-amber-400 border-amber-900'
            }`}>
              {role.replace('PA_', '')}
            </span>
          </div>

          {/* Real-time incident list component */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <IncidentList
              incidents={incidents}
              selectedId={selectedIncidentId}
              onSelect={setSelectedIncidentId}
              onCreateNew={user ? handleCreateIncident : () => alert('Zaloguj się, aby tworzyć zdarzenia w chmurze!')}
              role={role}
            />
          </div>

          {/* User login & session profile settings block */}
          <div className="p-3 border-t border-gray-850 bg-gray-950/80 flex flex-col gap-2.5">
            {user ? (
              <>
                {/* Profile settings button card */}
                <button
                  onClick={() => setShowProfileModal(true)}
                  className="flex items-center gap-2.5 text-left p-2 rounded-lg bg-gray-900/50 hover:bg-gray-900 border border-gray-850 hover:border-gray-805 transition-all truncate group"
                  title="Kliknij, aby zmienić ustawienia roli urządzenia"
                >
                  <div className="w-8 h-8 rounded-full bg-red-950/40 border border-red-900 flex items-center justify-center text-red-400 font-bold font-mono group-hover:bg-red-900 group-hover:text-white transition-all shrink-0">
                    {user.email ? user.email[0].toUpperCase() : 'U'}
                  </div>
                  <div className="truncate flex-1">
                    <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block">
                      Posterunek: {role.replace('PA_', '')}
                    </span>
                    <span className="text-xs text-gray-400 group-hover:text-white truncate block">
                      {user.email}
                    </span>
                  </div>
                </button>

                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] text-gray-500 font-medium italic truncate max-w-[140px]" title={station}>
                    {station}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-gray-400 hover:text-white bg-gray-900 border border-gray-800 rounded hover:bg-gray-850 transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    Wyloguj
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold text-white bg-red-700 hover:bg-red-650 rounded-lg transition-colors shadow-lg shadow-red-950/20"
              >
                <LogIn className="w-3.5 h-3.5" />
                Zaloguj (Połącz z Chmurą)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main workspace (Form and Map) */}
      {selectedIncidentId ? (
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          
          {/* 2. Middle Content Pane: Tab selector and form sections */}
          <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-gray-850 bg-gray-950 print:overflow-visible print:h-auto">
            
            {/* Header toolbar */}
            <header className="px-6 py-3.5 bg-gray-950 border-b border-gray-855 flex items-center justify-between shrink-0 flex-wrap gap-4 print:hidden">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowSidebar(!showSidebar)}
                  className={`p-1.5 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white transition-colors ${
                    showSidebar ? 'text-red-500 border-red-950/60 bg-red-950/20' : ''
                  }`}
                  title="Przełącz listę zdarzeń"
                >
                  <List className="w-4 h-4" />
                </button>
                
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {formData.numerEwid || 'Brak Numeru (Draft KDR)'}
                    </h2>
                    {!user ? (
                      <span className="text-[10px] bg-gray-800 text-gray-400 border border-gray-700 px-1.5 py-0.5 rounded">
                        Tryb Offline
                      </span>
                    ) : role.startsWith('PA_JRG') && !formData.paProcessed ? (
                      <span className="text-[10px] bg-red-950 text-red-400 border border-red-900 px-1.5 py-0.5 rounded animate-pulse font-bold">
                        Wymaga zatwierdzenia
                      </span>
                    ) : isSaving ? (
                      <span className="text-[10px] bg-amber-950 text-amber-400 border border-amber-900 px-1.5 py-0.5 rounded animate-pulse">
                        Zapisywanie...
                      </span>
                    ) : isSaved ? (
                      <span className="text-[10px] bg-green-950 text-green-400 border border-green-900 px-1.5 py-0.5 rounded">
                        Zapisano
                      </span>
                    ) : (
                      <span className="text-[10px] bg-red-950/40 text-red-400 border border-red-900/60 px-1.5 py-0.5 rounded">
                        Online ({role})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {!user ? 'Dane zapisywane lokalnie' : `Zarządzanie buforem dla stacji: ${station}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* JRG PA approval button */}
                {role.startsWith('PA_JRG') && !formData.paProcessed && selectedIncidentId !== 'local_incident' && (
                  <button
                    onClick={handleApproveIncident}
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-green-755 hover:bg-green-700 rounded transition-colors shadow-lg animate-pulse"
                  >
                    Zatwierdź meldunek i czasy
                  </button>
                )}

                {!user && (
                  <button
                    onClick={handleResetLocal}
                    className="px-3 py-1.5 text-xs font-semibold text-gray-400 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-850 rounded transition-colors"
                  >
                    Resetuj
                  </button>
                )}

                <button
                  onClick={() => setShowMap(!showMap)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border transition-colors ${
                    showMap
                      ? 'bg-red-950/60 text-red-400 border-red-900'
                      : 'bg-gray-900 text-gray-400 border-gray-850 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>{showMap ? 'Ukryj mapę' : 'Pokaż mapę'}</span>
                </button>

                <button
                  onClick={handlePrintPDF}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-300 bg-gray-900 border border-gray-850 rounded hover:bg-gray-800 hover:text-white transition-colors"
                  title="Drukuj Informację ze Zdarzenia (PDF)"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Drukuj PDF</span>
                </button>

                <button
                  onClick={handleExportXML}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-300 bg-gray-900 border border-gray-850 rounded hover:bg-gray-800 hover:text-white transition-colors"
                  title="Eksportuj do formatu SWD PSP XML"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Eksport XML</span>
                </button>

                <button
                  onClick={handleExportJSON}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-300 bg-gray-900 border border-gray-850 rounded hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  JSON
                </button>
              </div>
            </header>

            {/* Form & Sidebar Navigation Layout */}
            <div className="flex-1 flex overflow-hidden print:overflow-visible print:block">
              
              {/* Tab Selector component inside main workspace */}
              <div className="w-52 bg-gray-950 shrink-0 border-r border-gray-900 hidden md:block print:hidden">
                <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
              </div>

              {/* Scrollable form panels */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-900/10 print:overflow-visible print:p-0 print:bg-transparent">
                <div className="max-w-3xl mx-auto bg-gray-900/30 p-4 md:p-6 border border-gray-850 rounded-xl shadow-xl print:shadow-none print:border-none print:bg-transparent print:p-0 print:max-w-full">
                  {activeTab === 'general' && (
                    <Section1_General data={formData} updateData={updateData} />
                  )}
                  {activeTab === 'times' && (
                    <Section2_Times data={formData} updateData={updateData} role={role} />
                  )}
                  {activeTab === 'operations' && (
                    <Section4_Operations data={formData} updateData={updateData} />
                  )}
                  {activeTab === 'forces_desc' && (
                    <Section3_ForcesAndDesc data={formData} updateData={updateData} />
                  )}
                  {activeTab === 'logs' && (
                    <IncidentActivityLog activityLog={formData.activityLog} />
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* 3. Right Content Pane: Map details */}
          {showMap && (
            <div className="w-full md:w-96 lg:w-[420px] shrink-0 h-1/2 md:h-full overflow-hidden p-4 bg-gray-950 flex flex-col z-10 print:hidden">
              <div className="text-xs font-bold text-gray-400 mb-2 flex items-center gap-1.5 px-1 uppercase tracking-wider shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                Mapa Taktyczna & Hydranty
              </div>
              <div className="flex-1 overflow-hidden">
                <MapPanel formData={formData} updateData={updateData} />
              </div>
            </div>
          )}

          {/* Print Layout Area (Rendered in print media only) */}
          <div id="print-area" className="hidden print:block bg-white text-black p-8 font-serif text-sm">
            <div className="text-center space-y-2 border-b-2 border-black pb-4 mb-4">
              <h1 className="text-xl font-bold uppercase">Informacja ze Zdarzenia</h1>
              <p className="text-sm font-semibold">Numer Ewidencyjny: {formData.numerEwid || 'BRAK'}</p>
              <p className="text-xs text-gray-600">Sporządzona dla KM PSP Katowice - Załącznik nr 6</p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-b pb-4 mb-4">
              <div>
                <h3 className="font-bold border-b mb-2">1. Dane Lokalizacyjne</h3>
                <p><strong>Miejscowość:</strong> {formData.miejscowosc}</p>
                <p><strong>Adres:</strong> ul. {formData.ulica} {formData.nrDomu} {formData.nrLokalu ? `m. ${formData.nrLokalu}` : ''}</p>
                <p><strong>Gmina/Powiat:</strong> {formData.gmina} / {formData.powiat}</p>
                <p><strong>Współrzędne GPS:</strong> {formData.wspolrzedneGeo || 'brak'}</p>
              </div>
              <div>
                <h3 className="font-bold border-b mb-2">2. Rodzaj i Powierzchnia</h3>
                <p><strong>Rodzaj Zdarzenia:</strong> {formData.rodzajZdarzenia}</p>
                <p><strong>Wielkość Zdarzenia:</strong> {formData.wielkoscZdarzenia || 'brak'}</p>
                <p><strong>Powierzchnia (m²):</strong> {formData.powierzchniaZdarzenia || '0'}</p>
                <p><strong>Ugaszono bez zastępów:</strong> {formData.ugaszonoBezJednostek ? 'Tak' : 'Nie'}</p>
              </div>
            </div>

            <div className="border-b pb-4 mb-4">
              <h3 className="font-bold border-b mb-2">3. Czasy Operacyjne</h3>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <p><strong>Zgłoszenie:</strong> {formData.czasZgloszenia || '-'}</p>
                <p><strong>Wyjazd zastępów:</strong> {formData.czasAlarmu || '-'}</p>
                <p><strong>Przybycie:</strong> {formData.czasPrzybycia || '-'}</p>
                <p><strong>Lokalizacja:</strong> {formData.czasLokalizacji || '-'}</p>
                <p><strong>Likwidacja:</strong> {formData.czasLikwidacji || '-'}</p>
                <p><strong>Powrót do bazy:</strong> {formData.czasPowrotu || '-'}</p>
              </div>
            </div>

            <div className="border-b pb-4 mb-4">
              <h3 className="font-bold border-b mb-2">4. Siły i Środki (Zadysponowane Zastępy)</h3>
              <p className="mb-2"><strong>Wybrane pojazdy JOP:</strong> {formData.zastepySelected && formData.zastepySelected.length > 0 ? formData.zastepySelected.join(', ') : 'brak'}</p>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <p><strong>JRG:</strong> {formData.pojazdyJRG || '0'} pojazdów / {formData.osobyJRG || '0'} osób</p>
                <p><strong>OSP KSRG:</strong> {formData.pojazdyOSP_KSRG || '0'} pojazdów / {formData.osobyOSP_KSRG || '0'} osób</p>
              </div>
            </div>

            <div className="border-b pb-4 mb-4">
              <h3 className="font-bold border-b mb-2">5. Statystyki Poszkodowanych</h3>
              <table className="w-full border-collapse border border-black text-center text-xs">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black p-1">Grupa</th>
                    <th className="border border-black p-1">Ranni</th>
                    <th className="border border-black p-1">Śmierć</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black p-1 font-bold">Dorośli</td>
                    <td className="border border-black p-1">{formData.ranniDorosli}</td>
                    <td className="border border-black p-1">{formData.smiercDorosli}</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-1 font-bold">Dzieci</td>
                    <td className="border border-black p-1">{formData.ranniDzieci}</td>
                    <td className="border border-black p-1">{formData.smiercDzieci}</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-1 font-bold">Strażacy</td>
                    <td className="border border-black p-1">{formData.ranniStrazacy}</td>
                    <td className="border border-black p-1">{formData.smiercStrazacy}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-3 mb-6">
              <h3 className="font-bold border-b pb-1">6. Opis Działań Ratowniczych</h3>
              <p className="text-xs whitespace-pre-wrap leading-relaxed">{formData.opisZdarzenia || 'brak szczegółowego opisu działań.'}</p>
              {formData.przybyliNaMiejsce && <p className="text-xs"><strong>Inne podmioty przybyłe:</strong> {formData.przybyliNaMiejsce}</p>}
              {formData.inneSluzbyText && <p className="text-xs"><strong>Inne służby (ilościowo):</strong> {formData.inneSluzbyText}</p>}
              {formData.przekazanieMiejsca && <p className="text-xs"><strong>Zapisy przekazania:</strong> {formData.przekazanieMiejsca}</p>}
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-black text-xs">
              <p>Wydrukowano z systemu: <strong>SWD-KDR CONNECT</strong></p>
              <div className="text-center w-64 border-t border-dashed border-black pt-2">
                <p>Podpis sporządzającego:</p>
                <p className="font-bold mt-2">{formData.sporzadzil || '_____________________'}</p>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Empty state placeholder when no incident is available */
        <div className="flex-1 flex items-center justify-center bg-gray-950 text-center p-8 print:hidden">
          <div className="max-w-md space-y-4 text-center mx-auto">
            <Radio className="w-16 h-16 text-gray-700 mx-auto animate-pulse" />
            <h2 className="text-xl font-bold text-gray-300">
              {!user ? 'Wyszukiwanie zdarzeń' : 'Brak aktywnych zdarzeń'}
            </h2>
            <p className="text-sm text-gray-500">
              {!user 
                ? (role === 'KDR' 
                  ? 'Zaloguj się, aby połączyć się z chmurą SK PSP Katowice i uzyskać przypisane meldunki.' 
                  : `Zaloguj się, aby zobaczyć bufor ${role.replace('PA_', '')}.`)
                : `Połączono z chmurą. Baza zdarzeń dla roli ${role} jest obecnie pusta. Utwórz nowe zdarzenie, aby rozpocząć.`}
            </p>
            {!user ? (
              <button
                onClick={handleLogin}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-600 rounded-md transition-colors shadow-lg mx-auto"
              >
                <LogIn className="w-4 h-4" />
                Zaloguj (Połącz z Chmurą)
              </button>
            ) : (
              <button
                onClick={handleCreateIncident}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-650 rounded-md transition-colors shadow-lg mx-auto"
              >
                <Plus className="w-4 h-4" />
                Utwórz nowe zdarzenie w chmurze
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
