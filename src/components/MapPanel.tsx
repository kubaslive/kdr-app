import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Search, MapPin, Loader2, Navigation } from 'lucide-react';
import { FormState } from '../types';

// Fix Leaflet marker icon issue in bundled apps
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapPanelProps {
  formData: FormState;
  updateData: (fields: Partial<FormState>) => void;
}

export function MapPanel({ formData, updateData }: MapPanelProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Parse coords
  const parseCoords = (coordsStr: string): [number, number] | null => {
    if (!coordsStr) return null;
    const parts = coordsStr.split(',').map(p => parseFloat(p.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return [parts[0], parts[1]]; // [lat, lon]
    }
    return null;
  };

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    // StrictMode double-mount safeguard: clear container and reset Leaflet ID
    if ((mapRef.current as any)._leaflet_id) {
      mapRef.current.innerHTML = '';
      delete (mapRef.current as any)._leaflet_id;
    }

    if (leafletMap.current) return;

    // Load leaflet CSS dynamically to avoid setup issues
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Default coordinates (Katowice center)
    const initialCoords = parseCoords(formData.wspolrzedneGeo) || [50.2649, 19.0238];

    // Create map instance
    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: true
    }).setView(initialCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    leafletMap.current = map;

    // Predefined hydrant points around Katowice center for firefighting simulation
    const MOCK_HYDRANTS = [
      { lat: 50.2655, lng: 19.0245, desc: 'Hydrant DN80 Nadziemny (Katowice, Korfantego), Sprawny' },
      { lat: 50.2638, lng: 19.0220, desc: 'Hydrant DN100 Podziemny (Katowice, Rynek), Sprawny' },
      { lat: 50.2662, lng: 19.0210, desc: 'Hydrant DN80 Nadziemny (Katowice, Sokolska), Niskie Ciśnienie' },
      { lat: 50.2640, lng: 19.0260, desc: 'Hydrant DN80 Podziemny (Katowice, Warszawska), Sprawny' },
      { lat: 50.2670, lng: 19.0280, desc: 'Hydrant DN100 Nadziemny (Katowice, Francuska), Sprawny' }
    ];

    MOCK_HYDRANTS.forEach((hydrant) => {
      L.circleMarker([hydrant.lat, hydrant.lng], {
        radius: 7,
        fillColor: '#2563eb',
        color: '#1d4ed8',
        weight: 2,
        fillOpacity: 0.85
      })
      .addTo(map)
      .bindPopup(`<strong style="color:#60a5fa">💧 Hydrant Pożarowy</strong><br/><span style="font-size:11px;color:#d1d5db">${hydrant.desc}</span>`);
    });

    // Add marker
    const marker = L.marker(initialCoords, {
      draggable: true
    }).addTo(map);
    markerRef.current = marker;

    // Map click handler
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      updateMarkerAndCoords(lat, lng);
    });

    // Marker dragend handler
    marker.on('dragend', () => {
      const latlng = marker.getLatLng();
      updateMarkerAndCoords(latlng.lat, latlng.lng);
    });

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // Update map when coordinates in form change (sync from other user)
  useEffect(() => {
    const coords = parseCoords(formData.wspolrzedneGeo);
    if (coords && leafletMap.current && markerRef.current) {
      const currentLatLng = markerRef.current.getLatLng();
      if (currentLatLng.lat !== coords[0] || currentLatLng.lng !== coords[1]) {
        markerRef.current.setLatLng(coords);
        leafletMap.current.setView(coords, leafletMap.current.getZoom());
      }
    }
  }, [formData.wspolrzedneGeo]);

  const updateMarkerAndCoords = (lat: number, lng: number) => {
    const formattedCoords = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    updateData({ wspolrzedneGeo: formattedCoords });

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
    if (leafletMap.current) {
      leafletMap.current.panTo([lat, lng]);
    }

    // Reverse geocode
    reverseGeocode(lat, lng);
  };

  // Reverse Geocoding via Nominatim
  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      setErrorMsg('');
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
        {
          headers: {
            'User-Agent': 'Karta-Zdarzenia-KDR-App/1.0'
          }
        }
      );
      if (!response.ok) throw new Error('Geocoding error');
      const data = await response.json();
      
      if (data.address) {
        const addr = data.address;
        
        // Map OSM address object to KDR FormState
        const mappedData: Partial<FormState> = {
          wojewodztwo: addr.state || formData.wojewodztwo,
          powiat: addr.county || addr.city || formData.powiat,
          gmina: addr.municipality || addr.city || formData.gmina,
          miejscowosc: addr.city || addr.town || addr.village || addr.suburb || formData.miejscowosc,
          ulica: addr.road || addr.suburb || '',
          nrDomu: addr.house_number || '',
          nrLokalu: '' // Clear unit number by default on pin move
        };

        updateData(mappedData);
      }
    } catch (error) {
      console.error('Reverse geocoding failed', error);
    }
  };

  // Forward Geocoding (Search Address)
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setErrorMsg('');

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchQuery)}&limit=1`,
        {
          headers: {
            'User-Agent': 'Karta-Zdarzenia-KDR-App/1.0'
          }
        }
      );
      if (!response.ok) throw new Error('Search failed');
      const results = await response.json();

      if (results && results.length > 0) {
        const { lat, lon, display_name } = results[0];
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lon);
        
        updateMarkerAndCoords(latitude, longitude);
        if (leafletMap.current) {
          leafletMap.current.setView([latitude, longitude], 15);
        }
      } else {
        setErrorMsg('Nie znaleziono adresu.');
      }
    } catch (error) {
      console.error('Address search failed', error);
      setErrorMsg('Błąd podczas wyszukiwania.');
    } finally {
      setIsSearching(false);
    }
  };

  // Get current GPS location
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolokalizacja nie jest obsługiwana w tej przeglądarce.');
      return;
    }

    setIsLocating(true);
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        updateMarkerAndCoords(latitude, longitude);
        if (leafletMap.current) {
          leafletMap.current.setView([latitude, longitude], 16);
        }
        setIsLocating(false);
      },
      (error) => {
        console.error('GPS location failed', error);
        setErrorMsg('Nie można pobrać lokalizacji GPS.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border border-gray-800 rounded-lg overflow-hidden shadow-xl">
      {/* Search Toolbar */}
      <div className="p-3 bg-gray-950 border-b border-gray-800 flex flex-col gap-2">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Wyszukaj adres (np. Katowice, Bracka 5)..."
              className="w-full bg-gray-900 border border-gray-700 rounded-md py-1.5 pl-9 pr-3 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-3 bg-red-700 text-white rounded-md text-sm font-medium hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors disabled:opacity-50"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Szukaj'}
          </button>
          <button
            type="button"
            onClick={handleLocateUser}
            disabled={isLocating}
            title="Pobierz z GPS telefonu"
            className="p-2 bg-gray-800 text-gray-300 rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          </button>
        </form>
        {errorMsg && <p className="text-xs text-red-500 px-1">{errorMsg}</p>}
      </div>

      {/* Map Container */}
      <div className="flex-1 relative min-h-[300px]">
        <div ref={mapRef} className="w-full h-full z-10" />
        <div className="absolute bottom-4 left-4 z-20 bg-gray-950/90 text-xs px-2.5 py-1.5 rounded border border-gray-800 text-gray-400 flex items-center gap-1.5 backdrop-blur-sm pointer-events-none shadow-md">
          <MapPin className="w-3.5 h-3.5 text-red-500" />
          <span>Kliknij lub przeciągnij pinezkę, aby ustalić adres</span>
        </div>
      </div>
    </div>
  );
}
