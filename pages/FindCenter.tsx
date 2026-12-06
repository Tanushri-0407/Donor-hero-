
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, MapPin, Phone, Navigation, AlertCircle, ExternalLink, Clock, User, X, Plus, Minus, LocateFixed, Calendar as CalendarIcon, Map as MapIcon, CheckCircle2, Heart, Mail, Droplet, Loader2, Landmark, Navigation2 } from 'lucide-react';
import { MOCK_CENTERS } from '../services/mockData.ts';
import { saveBooking } from '../services/storage.ts';
import { BloodCenter } from '../types.ts';
import L from 'leaflet';

// Haversine Formula for distance calculation
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const DEFAULT_COORDS = { lat: 15.8497, lng: 74.4977 }; // Belgaum, KA (Fallback)
const KARNATAKA_CITIES = ['Belgaum', 'Hubli', 'Bangalore', 'Mangalore', 'Mysore', 'Dharwad', 'Gulbarga', 'Davanagere', 'Shimoga'];
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Old/new city names should match each other (Belagavi = Belgaum, etc.)
const CITY_ALIASES: Record<string, string> = {
  belagavi: 'belgaum', bengaluru: 'bangalore', mysuru: 'mysore', hubballi: 'hubli',
  mangaluru: 'mangalore', kalaburagi: 'gulbarga', shivamogga: 'shimoga', davangere: 'davanagere',
};
function normalizeText(s: string) {
  let t = (s || '').toLowerCase().trim();
  for (const [k, v] of Object.entries(CITY_ALIASES)) t = t.split(k).join(v);
  return t;
}

// Source 1: Nominatim (OpenStreetMap search). Same server the city lookup uses, so it is the most reliable.
async function fetchNominatimCenters(lat: number, lng: number, delta = 0.25): Promise<BloodCenter[]> {
  const viewbox = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`; // ~28 km box
  const terms = ['blood bank', 'blood donation centre'];
  const seen = new Set<string>();
  const out: BloodCenter[] = [];
  for (let i = 0; i < terms.length; i++) {
    if (i > 0) await new Promise(r => setTimeout(r, 1100)); // Nominatim allows ~1 request per second
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=en&addressdetails=1&extratags=1&limit=40&bounded=1&viewbox=${viewbox}&q=${encodeURIComponent(terms[i])}`
    );
    if (!res.ok) throw new Error(`Nominatim returned ${res.status}`);
    const rows = await res.json();
    for (const r of rows) {
      const x = r.extratags || {};
      const looksRelevant = /blood/i.test(r.name || '') || ['blood_bank', 'blood_donation'].includes(r.type) || x.healthcare === 'blood_donation';
      if (!looksRelevant) continue;
      const id = `osm-${r.osm_type}-${r.osm_id}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const a = r.address || {};
      out.push({
        id,
        name: r.name || String(r.display_name).split(',')[0] || 'Blood donation point',
        address: String(r.display_name).split(', ').slice(0, 4).join(', '),
        city: a.city || a.town || a.village || a.county || '',
        zipCode: a.postcode || '',
        phone: x.phone || x['contact:phone'] || '',
        neededTypes: [],
        coordinates: { lat: parseFloat(r.lat), lng: parseFloat(r.lon) },
      });
    }
  }
  return out;
}

// Source 2: Overpass (OpenStreetMap database query).
// The public Overpass servers are often busy, so we try several before giving up.
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

async function fetchOsmCenters(lat: number, lng: number, radiusM = 20000): Promise<BloodCenter[]> {
  const around = `(around:${radiusM},${lat},${lng})`;
  const query = `[out:json][timeout:20];(nwr["healthcare"="blood_donation"]${around};nwr["amenity"="blood_bank"]${around};nwr["amenity"="blood_donation"]${around};);out center tags;`;
  let data: any = null;
  let lastError: unknown = null;
  for (const url of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`${url} returned ${res.status}`);
      data = await res.json();
      break;
    } catch (err) {
      console.warn('Overpass server failed, trying next:', err);
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  if (!data) throw lastError ?? new Error('All Overpass servers failed');
  const out: BloodCenter[] = [];
  for (const el of data.elements || []) {
    const t = el.tags || {};
    const clat = el.lat ?? el.center?.lat;
    const clng = el.lon ?? el.center?.lon;
    if (clat == null || clng == null) continue;
    const address =
      t['addr:full'] ||
      [t['addr:housenumber'], t['addr:street'], t['addr:suburb'], t['addr:city']].filter(Boolean).join(', ') ||
      'Address not listed';
    out.push({
      id: `osm-${el.type}-${el.id}`,
      name: t.name || 'Blood donation point',
      address,
      city: t['addr:city'] || '',
      zipCode: t['addr:postcode'] || '',
      phone: t.phone || t['contact:phone'] || '',
      neededTypes: [],
      coordinates: { lat: clat, lng: clng },
    });
  }
  return out;
}

const FindCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCenterId, setSelectedCenterId] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number, lng: number } | null>(null);
  const [userCity, setUserCity] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isFollowingUser, setIsFollowingUser] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [selectedManualCity, setSelectedManualCity] = useState<string | null>(null);
  const [fetchedCenters, setFetchedCenters] = useState<BloodCenter[]>([]);
  const [isLoadingCenters, setIsLoadingCenters] = useState(false);
  
  const [bookingDetails, setBookingDetails] = useState({ name: '', phone: '', email: '', 
    bloodType: '', 
    date: '' 
  });
  
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [centersError, setCentersError] = useState<string | null>(null);
  const [centersLoaded, setCentersLoaded] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [cityQuery, setCityQuery] = useState('');
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const manualCityRef = useRef(false); // true when the user picked a city by hand
  const cityRef = useRef<string | null>(null);
  useEffect(() => { cityRef.current = userCity; }, [userCity]);

  // 1. Geolocation: fast first fix, then quiet updates. Never overwrites a manually chosen city.
  const applyPosition = useCallback(async (position: GeolocationPosition) => {
    if (manualCityRef.current) return;
    const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
    // ignore tiny GPS jitter (< 50 m) so we don't re-render / refetch for nothing
    setUserCoords(prev => (prev && getDistance(prev.lat, prev.lng, coords.lat, coords.lng) < 0.05 ? prev : coords));
    setLocationError(null);
    if (!cityRef.current) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&accept-language=en&lat=${coords.lat}&lon=${coords.lng}&zoom=10`);
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state_district;
        if (city && !manualCityRef.current) setUserCity(city);
      } catch (err) {
        console.error('Reverse geocoding failed', err);
      }
    }
  }, []);

  const handleGeoError = useCallback((error: GeolocationPositionError) => {
    if (manualCityRef.current) return;
    setUserCoords(prev => prev ?? DEFAULT_COORDS);
    setLocationError(error.code === error.PERMISSION_DENIED ? 'Location access denied.' : 'Location unavailable.');
  }, []);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setUserCoords(DEFAULT_COORDS);
      setLocationError('Location not supported.');
      return;
    }
    // Low accuracy + cached fix = fast. High accuracy forces a slow fresh GPS lock.
    navigator.geolocation.getCurrentPosition(applyPosition, handleGeoError, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
    const watchId = navigator.geolocation.watchPosition(applyPosition, () => {}, { enableHighAccuracy: false, timeout: 30000, maximumAge: 30000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [applyPosition, handleGeoError]);

  // Keep the "you are here" dot and map in sync with location
  useEffect(() => {
    if (!userCoords) return;
    if (!manualCityRef.current) userMarkerRef.current?.setLatLng([userCoords.lat, userCoords.lng]);
    if (isFollowingUser && leafletMap.current) leafletMap.current.panTo([userCoords.lat, userCoords.lng]);
  }, [userCoords, isFollowingUser]);

  // Load real centers around the current area (re-runs only when you move ~1 km or change city)
  const areaKey = userCoords ? `${userCoords.lat.toFixed(2)},${userCoords.lng.toFixed(2)}` : null;
  useEffect(() => {
    if (!userCoords) return;
    let cancelled = false;
    setIsLoadingCenters(true);
    setCentersError(null);
    setCentersLoaded(false);
    const results: BloodCenter[][] = [];
    let finished = 0;
    let failures = 0;
    const lat = userCoords.lat;
    const lng = userCoords.lng;
    const distTo = (c: BloodCenter) => getDistance(lat, lng, c.coordinates.lat, c.coordinates.lng);

    const merge = () => {
      const byId = new Map<string, BloodCenter>();
      results.flat().forEach(c => { if (!byId.has(c.id)) byId.set(c.id, c); });
      const fresh = Array.from(byId.values())
        // skip entries that duplicate our hand-verified list (within 200 m)
        .filter(c => !MOCK_CENTERS.some(m => getDistance(m.coordinates.lat, m.coordinates.lng, c.coordinates.lat, c.coordinates.lng) < 0.2))
        .map(c => ({ ...c, city: c.city || userCity || '' }))
        .sort((a, b) => distTo(a) - distTo(b));
      setFetchedCenters(fresh);
    };

    const done = (list: BloodCenter[] | null) => {
      if (cancelled) return;
      finished++;
      if (list) results.push(list); else failures++;
      merge();
      if ((list && list.length > 0) || finished === 2) setIsLoadingCenters(false);
      if (finished === 2) {
        setCentersLoaded(true);
        if (failures === 2) setCentersError('Could not load more centers right now.');
      }
    };

    fetchNominatimCenters(lat, lng).then(done, err => { console.warn('Nominatim failed', err); done(null); });
    fetchOsmCenters(lat, lng).then(done, err => { console.warn('Overpass failed', err); done(null); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaKey, retryKey]);

  // Search ANY city in India (instead of a fixed dropdown)
  const handleCitySearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const q = cityQuery.trim();
    if (!q) return;
    setIsSearchingCity(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&accept-language=en&q=${encodeURIComponent(q)}`);
      const results = await res.json();
      if (!results.length) {
        setLocationError('City not found.');
        return;
      }
      const coords = { lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) };
      manualCityRef.current = true;
      setSelectedManualCity(q);
      setUserCity(q);
      setUserCoords(coords);
      setLocationError(null);
      setIsFollowingUser(false);
      setCityQuery('');
      leafletMap.current?.flyTo([coords.lat, coords.lng], 13, { duration: 1.5 });
    } catch (err) {
      console.error('City search failed', err);
      setLocationError('City search failed.');
    } finally {
      setIsSearchingCity(false);
    }
  }, [cityQuery]);

  const handleUseGps = useCallback(() => {
    manualCityRef.current = false;
    setSelectedManualCity(null);
    setUserCity(null);
    setIsFollowingUser(true);
    navigator.geolocation.getCurrentPosition(applyPosition, handleGeoError, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
  }, [applyPosition, handleGeoError]);

  // 3. Smart Search & Suggestion Logic
  const { matches, nearestCenter, karnatakaSuggestions, allCenters } = useMemo(() => {
    const combinedCenters = [...MOCK_CENTERS, ...fetchedCenters];
    
    // Sort all centers by distance first
    const sortedByDistance = [...combinedCenters].sort((a, b) => {
      const distA = userCoords ? getDistance(userCoords.lat, userCoords.lng, a.coordinates.lat, a.coordinates.lng) : 0;
      const distB = userCoords ? getDistance(userCoords.lat, userCoords.lng, b.coordinates.lat, b.coordinates.lng) : 0;
      return distA - distB;
    });

    const nearest = sortedByDistance[0];

    // Get primary search matches
    const q = normalizeText(searchTerm);
    let filtered = combinedCenters.filter(center =>
      normalizeText(center.name).includes(q) ||
      normalizeText(center.city).includes(q) ||
      normalizeText(center.address).includes(q)
    );

    // Sort search matches by distance
    if (userCoords) {
      filtered = filtered.sort((a, b) => {
        const distA = getDistance(userCoords.lat, userCoords.lng, a.coordinates.lat, a.coordinates.lng);
        const distB = getDistance(userCoords.lat, userCoords.lng, b.coordinates.lat, b.coordinates.lng);
        return distA - distB;
      });
    }

    // Get Karnataka suggestions (not already in search matches, and exclude nearest if already shown)
    const matchesIds = searchTerm.trim() ? new Set(filtered.map(m => m.id)) : new Set<string>();
    let suggestions = MOCK_CENTERS.filter(center =>
      !matchesIds.has(center.id) && !(!searchTerm.trim() && nearest && center.id === nearest.id)
    );

    if (userCoords) {
      suggestions = suggestions.sort((a, b) => {
        const distA = getDistance(userCoords.lat, userCoords.lng, a.coordinates.lat, a.coordinates.lng);
        const distB = getDistance(userCoords.lat, userCoords.lng, b.coordinates.lat, b.coordinates.lng);
        return distA - distB;
      });
    }

    return { matches: filtered, nearestCenter: nearest, karnatakaSuggestions: suggestions, allCenters: combinedCenters };
  }, [searchTerm, userCoords, fetchedCenters]);



  const activeCenter = allCenters.find(c => c.id === selectedCenterId);

  // 2. Map Setup
  useEffect(() => {
    if (!mapRef.current) return;
    const startPoint = userCoords || DEFAULT_COORDS;
    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, { zoomControl: false }).setView([startPoint.lat, startPoint.lng], 13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(leafletMap.current);
      markersRef.current = L.layerGroup().addTo(leafletMap.current);
      const userIcon = L.divIcon({ className: 'user-location-dot', iconSize: [14, 14], iconAnchor: [7, 7] });
      userMarkerRef.current = L.marker([startPoint.lat, startPoint.lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(leafletMap.current);
      leafletMap.current.on('dragstart', () => setIsFollowingUser(false));
    }
    if (markersRef.current && leafletMap.current) {
      markersRef.current.clearLayers();
      allCenters.forEach(center => {
        // Only add markers for centers with valid coordinates (not the placeholder 0,0)
        if (center.coordinates.lat !== 0 || center.coordinates.lng !== 0) {
          const isSelected = selectedCenterId === center.id;
          const centerIcon = L.divIcon({
            html: `<div class="p-1 rounded-full border-2 ${isSelected ? 'bg-red-600 border-white' : 'bg-white border-red-600'} shadow-lg transform transition-transform hover:scale-125">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${isSelected ? 'white' : '#D32F2F'}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    </div>`,
            className: 'custom-div-icon',
            iconSize: [28, 28],
            iconAnchor: [14, 28]
          });
          L.marker([center.coordinates.lat, center.coordinates.lng], { icon: centerIcon })
            .addTo(markersRef.current!)
            .on('click', () => {
              setSelectedCenterId(center.id);
              setIsFollowingUser(false);
            });
        }
      });
    }
  }, [userCoords, selectedCenterId, isFollowingUser, allCenters]);

  const handleSelectFromList = (center: BloodCenter) => {
    setSelectedCenterId(center.id);
    setIsFollowingUser(false);
    if (leafletMap.current) {
      leafletMap.current.flyTo([center.coordinates.lat, center.coordinates.lng], 16, { duration: 1.5 });
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCenter) return;
    const saved = saveBooking({
      centerId: activeCenter.id,
      centerName: activeCenter.name,
      centerPhone: activeCenter.phone,
      centerCity: activeCenter.city,
      name: bookingDetails.name.trim(),
      phone: bookingDetails.phone.trim(),
      email: bookingDetails.email.trim(),
      bloodType: bookingDetails.bloodType,
      date: bookingDetails.date,
    });
    if (!saved) {
      setBookingError('Could not save on this device (browser storage is blocked).');
      return;
    }
    setBookingError(null);
    setBookingSuccess(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setBookingSuccess(false);
    setBookingDetails({ name: '', phone: '', email: '', bloodType: '', date: '' });
    setBookingError(null);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col md:flex-row overflow-hidden relative">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-1/3 lg:w-1/4 border-r border-slate-200 flex flex-col bg-white z-20 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex-shrink-0">
          <h2 className="text-2xl font-bold text-[#1A237E] mb-1">Find a Center</h2>
          
          {/* Status Badge: High Accuracy Location */}
          <div className="mt-3 mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-100/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="flex items-center space-x-3 relative z-10">
              <div className="bg-[#D32F2F] p-2 rounded-xl shadow-md">
                <LocateFixed className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div className="flex flex-col flex-grow">
                <span className="uppercase tracking-widest text-[9px] font-bold text-[#D32F2F]/60">Your Live Location</span>
                {locationError && (
                  <span className="text-[10px] text-red-600 font-bold mb-1 uppercase">{locationError}</span>
                )}
                <span className="font-bold text-[#1A237E] text-sm leading-tight truncate">
                  {userCity ? userCity : (locationError ? 'Not set' : 'Detecting...')}
                </span>
                <form onSubmit={handleCitySearch} className="flex gap-1 mt-1.5">
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Search any city..."
                    className="flex-grow min-w-0 bg-white border border-red-200 rounded-lg text-xs font-bold text-[#1A237E] focus:outline-none px-2 py-1"
                  />
                  <button type="submit" disabled={isSearchingCity} className="bg-[#D32F2F] text-white text-xs font-bold px-2 rounded-lg disabled:opacity-60">
                    {isSearchingCity ? '...' : 'Go'}
                  </button>
                </form>
                {selectedManualCity && (
                  <button type="button" onClick={handleUseGps} className="text-[10px] text-left text-[#1A237E] underline mt-1">
                    Use my GPS location instead
                  </button>
                )}
                {userCoords && !locationError && (
                  <span className="font-mono text-[9px] text-slate-400 mt-0.5">
                    {userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by city or hospital..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D32F2F] text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/20">
          
          {/* 1. Show Nearest Center First (If not searching) */}
          {!searchTerm && nearestCenter && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <p className="text-[11px] text-[#D32F2F] mb-3 font-bold uppercase tracking-wider flex items-center px-2">
                <Navigation2 className="w-3 h-3 mr-1.5 fill-current" />
                Absolute Nearest To You
              </p>
              <div 
                onClick={() => handleSelectFromList(nearestCenter)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer bg-white group shadow-md border-[#D32F2F] ring-4 ring-red-50`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-[#1A237E] leading-tight text-sm">{nearestCenter.name}</h3>
                  <span className="text-[10px] font-bold text-white bg-[#D32F2F] px-2 py-0.5 rounded-lg whitespace-nowrap shadow-sm">
                    {userCoords ? getDistance(userCoords.lat, userCoords.lng, nearestCenter.coordinates.lat, nearestCenter.coordinates.lng).toFixed(1) : '0'} km
                  </span>
                </div>
                <div className="flex items-start text-[11px] text-slate-500">
                  <MapPin className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-slate-400" />
                  <span className="line-clamp-1">{nearestCenter.city} (Nearest)</span>
                </div>
              </div>
            </div>
          )}

          {/* 2. Search Results / Matches */}
          {searchTerm && matches.length > 0 && (
            <div className="animate-in fade-in duration-300">
              <p className="text-[11px] text-slate-500 mb-3 font-bold uppercase tracking-wider flex items-center px-2">
                <MapPin className="w-3 h-3 mr-1.5" />
                Matches for "{searchTerm}"
              </p>
              <div className="space-y-3">
                {matches.map(center => {
                  const distance = userCoords ? getDistance(userCoords.lat, userCoords.lng, center.coordinates.lat, center.coordinates.lng).toFixed(1) : null;
                  return (
                    <div 
                      key={center.id}
                      onClick={() => handleSelectFromList(center)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white group shadow-sm ${
                        selectedCenterId === center.id ? 'border-[#D32F2F] ring-2 ring-red-50' : 'border-slate-100 hover:border-[#D32F2F]/30'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-[#1A237E] group-hover:text-[#D32F2F] leading-tight text-sm">{center.name}</h3>
                        {distance && <span className="text-[10px] text-slate-400">{distance} km</span>}
                      </div>
                      <span className="text-[10px] text-slate-400">{center.city}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Karnataka Suggestions (Dynamic) */}
          <div className="animate-in fade-in duration-500 delay-200">
            <p className="text-[11px] text-slate-500 mb-3 font-bold uppercase tracking-wider flex items-center px-2">
              <Landmark className="w-3 h-3 mr-1.5" />
              Other listed centers (nearest first)
            </p>
            <div className="space-y-3">
              {karnatakaSuggestions.slice(0, 8).map(center => {
                const distance = userCoords ? getDistance(userCoords.lat, userCoords.lng, center.coordinates.lat, center.coordinates.lng).toFixed(1) : null;
                return (
                  <div 
                    key={center.id}
                    onClick={() => handleSelectFromList(center)}
                    className="p-4 rounded-2xl border border-slate-100 transition-all cursor-pointer bg-white group shadow-sm hover:border-[#D32F2F]/30 opacity-80 hover:opacity-100"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-[#1A237E] text-xs">{center.name}</h3>
                      {distance && <span className="text-[9px] text-slate-400">{distance} km</span>}
                    </div>
                    <span className="text-[9px] text-slate-400">{center.city}</span>
                  </div>
                );
              })}
            </div>
          </div>


          {/* 4. Centers in Your City (from Google Search) */}
          {(isLoadingCenters || fetchedCenters.length > 0 || centersError || centersLoaded) && (
            <div className="animate-in fade-in duration-500 delay-300">
              <p className="text-[11px] text-[#1A237E] mb-3 font-bold uppercase tracking-wider flex items-center px-2">
                <MapIcon className="w-3 h-3 mr-1.5 fill-current" />
                More centers near {userCity || 'you'} (OpenStreetMap, unverified)
              </p>
              <div className="space-y-3">
                {isLoadingCenters ? (
                  <div className="p-4 text-center text-slate-500 text-sm">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                    Searching for centers...
                  </div>
                ) : (
                  fetchedCenters.map(center => (
                    <div 
                      key={center.id}
                      onClick={() => handleSelectFromList(center)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white group shadow-sm ${selectedCenterId === center.id ? 'border-[#D32F2F] ring-2 ring-red-50' : 'border-slate-100 hover:border-[#D32F2F]/30'}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-[#1A237E] group-hover:text-[#D32F2F] leading-tight text-sm">{center.name}</h3>
                        {userCoords && <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">{getDistance(userCoords.lat, userCoords.lng, center.coordinates.lat, center.coordinates.lng).toFixed(1)} km</span>}
                      </div>
                      <span className="text-[10px] text-slate-400 block">{center.address}</span>
                      {center.phone && <span className="text-[10px] text-slate-500 block mt-0.5">{center.phone}</span>}
                    </div>
                  ))
                )}
                {centersError && (
                  <p className="text-[11px] text-red-500 px-2">
                    {centersError}{' '}
                    <button type="button" onClick={() => setRetryKey(k => k + 1)} className="underline font-bold">Retry</button>
                  </p>
                )}
                {centersLoaded && fetchedCenters.length === 0 && !centersError && (
                  <p className="text-[11px] text-slate-500 px-2">No extra centers found in OpenStreetMap near here. Map data for blood banks can be thin, so search the list above or call a nearby hospital.</p>
                )}
              </div>
            </div>
          )}

          <p className="text-[10px] text-slate-400 px-2 pb-2">
            Always call the center to confirm availability before you travel. Centers marked "unverified" come from community map data and may be out of date.
          </p>

        </div>
      </div>

      {/* Map Content */}
      <div className="flex-1 relative bg-slate-100">
        <div ref={mapRef} className="w-full h-full z-0" />
        
        {/* Map Controls */}
        <div className="absolute top-4 right-4 z-[1000] flex flex-col space-y-2">
          <button 
            onClick={() => {
              const target = userCoords || DEFAULT_COORDS;
              setIsFollowingUser(true);
              leafletMap.current?.flyTo([target.lat, target.lng], 16, { duration: 1.5 });
            }}
            className={`p-3 rounded-2xl shadow-2xl border transition-all active:scale-90 ${isFollowingUser ? 'bg-[#D32F2F] text-white border-transparent' : 'bg-white text-[#D32F2F] border-slate-200 hover:bg-slate-50'}`}
          >
            <Navigation className={`w-5 h-5 ${isFollowingUser ? 'fill-current' : ''}`} />
          </button>
          
          <div className="flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <button onClick={() => leafletMap.current?.zoomIn()} className="p-3 hover:bg-slate-50 transition-colors border-b border-slate-100">
              <Plus className="w-5 h-5 text-slate-600" />
            </button>
            <button onClick={() => leafletMap.current?.zoomOut()} className="p-3 hover:bg-slate-50 transition-colors">
              <Minus className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Info Overlay for Selected Center */}
        {activeCenter && (
          <div className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 z-[1000] bg-white p-6 rounded-3xl shadow-2xl border-t-4 border-[#D32F2F] animate-in slide-in-from-bottom-8 duration-500">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#1A237E] leading-tight">{activeCenter.name}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center">
                  <MapPin className="w-3 h-3 mr-1" /> {activeCenter.address}, {activeCenter.city}
                </p>
              </div>
              <button onClick={() => setSelectedCenterId(null)} className="text-slate-400 p-2"><X size={20}/></button>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl mb-6 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-1">Phone Contact</span>
                <span className="text-lg font-bold text-[#1A237E]">{activeCenter.phone || 'Not listed'}</span>
              </div>
              {activeCenter.phone && <a href={`tel:${activeCenter.phone}`} className="w-12 h-12 flex items-center justify-center bg-[#D32F2F] rounded-2xl text-white shadow-lg"><Phone size={22}/></a>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a 
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${activeCenter.address}, ${activeCenter.city}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all"
              >
                Directions <ExternalLink className="ml-2 w-4 h-4" />
              </a>
              <button onClick={() => setIsBookingModalOpen(true)} className="bg-[#D32F2F] text-white py-4 rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl shadow-red-100 text-sm">
                Book Slot
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Appointment Modal */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            {bookingSuccess ? (
              <div className="p-10 text-center">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} />
                </div>
                <h2 className="text-2xl font-bold text-[#1A237E] mb-2">Slot request saved</h2>
                <p className="text-slate-500 mb-8 leading-relaxed text-sm">
                  Saved on this device for <span className="font-bold text-[#D32F2F]">{bookingDetails.date}</span> at <span className="font-bold">{activeCenter?.name}</span>. The center has not been notified, so please {activeCenter?.phone ? 'call to confirm your slot.' : 'contact them to confirm your slot.'}
                </p>
                {activeCenter?.phone && (
                  <a href={`tel:${activeCenter.phone}`} className="w-full py-4 mb-3 font-bold text-white bg-[#D32F2F] rounded-2xl shadow-lg flex items-center justify-center"><Phone size={18} className="mr-2" /> Call {activeCenter.phone}</a>
                )}
                <button onClick={closeBookingModal} className="w-full py-4 font-bold text-[#1A237E] bg-slate-100 rounded-2xl">Back to Map</button>
              </div>
            ) : (
              <>
                <div className="p-8 bg-[#D32F2F] text-white relative">
                  <h2 className="text-2xl font-bold">Request a Slot</h2>
                  <p className="text-sm opacity-80 mt-1">{activeCenter?.name}</p>
                  <button onClick={closeBookingModal} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full"><X size={20} /></button>
                </div>
                <form onSubmit={handleBookingSubmit} className="p-8 space-y-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input required type="text" placeholder="Full Name" className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#D32F2F]/20" value={bookingDetails.name} onChange={(e) => setBookingDetails({...bookingDetails, name: e.target.value})} />
                    </div>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input required type="tel" pattern="[0-9+\-\s]{7,15}" title="Enter a valid phone number" placeholder="Phone Number" className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#D32F2F]/20" value={bookingDetails.phone} onChange={(e) => setBookingDetails({...bookingDetails, phone: e.target.value})} />
                    </div>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input required type="email" placeholder="Email Address" className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#D32F2F]/20" value={bookingDetails.email} onChange={(e) => setBookingDetails({...bookingDetails, email: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <Droplet className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <select required className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none appearance-none" value={bookingDetails.bloodType} onChange={(e) => setBookingDetails({...bookingDetails, bloodType: e.target.value})}>
                          <option value="">Type</option>
                          {BLOOD_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                      </div>
                      <div className="relative">
                        <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input required type="date" className="w-full pl-10 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-xs" min={new Date().toISOString().split('T')[0]} value={bookingDetails.date} onChange={(e) => setBookingDetails({...bookingDetails, date: e.target.value})} />
                      </div>
                    </div>
                  </div>
                  {bookingError && <p className="text-sm text-red-600 font-bold">{bookingError}</p>}
                  <button type="submit" disabled={isSubmitting} className="w-full py-4 font-bold text-white bg-[#D32F2F] rounded-2xl shadow-lg flex items-center justify-center hover:bg-red-700 transition-colors">
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Slot Request'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FindCenter;
