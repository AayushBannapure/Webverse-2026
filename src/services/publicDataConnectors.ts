import { DataSourceRecord } from '@/types/monsoonwatch';

export interface LiveWeatherSnapshot {
  source: 'Open-Meteo Weather API' | 'Demonstration Fallback';
  provenance: 'LIVE_PUBLIC_DATA' | 'SIMULATED_DEMONSTRATION_DATA';
  fetchedAt: string;
  temperatureC: number;
  humidityPct: number;
  precipitationMmHr: number;
  precipitation24hMm: number;
  windGustKmh: number;
  hourlyForecast: { time: string; rainMm: number; tempC: number }[];
}

export interface LiveSeismicEvent {
  id: string;
  place: string;
  magnitude: number;
  time: string;
  lat: number;
  lng: number;
}

export const INITIAL_DATA_SOURCES: DataSourceRecord[] = [
  {
    id: 'src-open-meteo',
    sourceName: 'Open-Meteo Weather Forecast API',
    provider: 'Open-Meteo / NOAA GFS & ECMWF',
    sourceType: 'LIVE_PUBLIC_DATA',
    accessMethod: 'REST JSON (CORS-enabled, no API key)',
    licenseInfo: 'CC BY 4.0 (Non-commercial / Open Data)',
    lastSuccessfulUpdate: null,
    status: 'ONLINE',
    spatialResolution: '~9–11 km grid',
    temporalResolution: 'Hourly',
    notes: 'Live precipitation, temperature, humidity, and wind gusts for Mumbai sector.',
  },
  {
    id: 'src-usgs-eq',
    sourceName: 'USGS Earthquake Hazards GeoJSON Feed',
    provider: 'U.S. Geological Survey',
    sourceType: 'LIVE_PUBLIC_DATA',
    accessMethod: 'FDSN Event Web Service (GeoJSON)',
    licenseInfo: 'Public Domain (USGS)',
    lastSuccessfulUpdate: null,
    status: 'ONLINE',
    spatialResolution: 'Global point epicenters',
    temporalResolution: 'Near real-time (1–5 min)',
    notes: 'Live seismic event detection feed (M >= 3.5).',
  },
  {
    id: 'src-imd',
    sourceName: 'India Meteorological Department (IMD)',
    provider: 'IMD / Ministry of Earth Sciences',
    sourceType: 'HISTORICAL_PUBLIC_DATA',
    accessMethod: 'https://api.imd.gov.in (IP-whitelisted / Server Proxy)',
    licenseInfo: 'Government of India Open Data / Attribution required',
    lastSuccessfulUpdate: null,
    status: 'DEMO_FALLBACK',
    spatialResolution: 'District / AWS Station',
    temporalResolution: '3-hourly / Daily',
    notes: 'Browser CORS & agency token restricted; threshold definitions & historical climatology used with live Open-Meteo fallback.',
  },
  {
    id: 'src-bhuvan',
    sourceName: 'ISRO Bhuvan & NFVAS',
    provider: 'NRSC / ISRO',
    sourceType: 'HISTORICAL_PUBLIC_DATA',
    accessMethod: 'OGC WMS / Bhuvan Portal (bhuvan.nrsc.gov.in)',
    licenseInfo: 'NRSC Bhuvan Terms of Use',
    lastSuccessfulUpdate: null,
    status: 'DEMO_FALLBACK',
    spatialResolution: '30m CartoDEM / Ward polygons',
    temporalResolution: 'Static / Seasonal',
    notes: 'Elevation & slope profiles for Mumbai wards derived from documented terrain baselines.',
  },
  {
    id: 'src-cwc',
    sourceName: 'Central Water Commission (CWC) Flood Forecast',
    provider: 'CWC / Ministry of Jal Shakti',
    sourceType: 'HISTORICAL_PUBLIC_DATA',
    accessMethod: 'https://ffs.india-water.gov.in (Portal / Agency API)',
    licenseInfo: 'Government of India Public Advisory',
    lastSuccessfulUpdate: null,
    status: 'DEMO_FALLBACK',
    spatialResolution: 'River Gauge Stations',
    temporalResolution: 'Hourly / 6-hourly',
    notes: 'Mithi & Ulhas basin reference thresholds documented; live river discharge supplemented by Open-Meteo GloFAS.',
  },
  {
    id: 'src-osm',
    sourceName: 'OpenStreetMap (OSM) Basemap & Roads',
    provider: 'OpenStreetMap Contributors',
    sourceType: 'LIVE_PUBLIC_DATA',
    accessMethod: 'Standard XYZ Tile Server & Overpass API',
    licenseInfo: 'ODbL 1.0',
    lastSuccessfulUpdate: new Date().toISOString(),
    status: 'ONLINE',
    spatialResolution: 'Street-level vector/tiles',
    temporalResolution: 'Continuous community updates',
    notes: 'Powers interactive Leaflet basemap and shelter/road context.',
  },
];

export async function fetchLiveOpenMeteoWeather(
  lat = 19.076,
  lng = 72.8777
): Promise<LiveWeatherSnapshot> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,wind_gusts_10m&hourly=precipitation,temperature_2m&forecast_days=1&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const hourlyPrecip: number[] = data.hourly?.precipitation ?? [];
    const hourlyTimes: string[] = data.hourly?.time ?? [];
    const hourlyTemps: number[] = data.hourly?.temperature_2m ?? [];

    const precipitation24hMm = Number(
      hourlyPrecip.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0).toFixed(1)
    );

    const hourlyForecast = hourlyTimes.slice(0, 12).map((t, idx) => ({
      time: t.slice(11, 16),
      rainMm: Number((hourlyPrecip[idx] ?? 0).toFixed(1)),
      tempC: Number((hourlyTemps[idx] ?? 29).toFixed(1)),
    }));

    return {
      source: 'Open-Meteo Weather API',
      provenance: 'LIVE_PUBLIC_DATA',
      fetchedAt: new Date().toISOString(),
      temperatureC: data.current?.temperature_2m ?? 29.5,
      humidityPct: data.current?.relative_humidity_2m ?? 82,
      precipitationMmHr: data.current?.precipitation ?? 0,
      precipitation24hMm,
      windGustKmh: data.current?.wind_gusts_10m ?? 22,
      hourlyForecast,
    };
  } catch {
    return {
      source: 'Demonstration Fallback',
      provenance: 'SIMULATED_DEMONSTRATION_DATA',
      fetchedAt: new Date().toISOString(),
      temperatureC: 28.4,
      humidityPct: 89,
      precipitationMmHr: 18.5,
      precipitation24hMm: 94.0,
      windGustKmh: 42.0,
      hourlyForecast: [
        { time: '11:00', rainMm: 14.2, tempC: 28.4 },
        { time: '12:00', rainMm: 22.8, tempC: 28.0 },
        { time: '13:00', rainMm: 31.5, tempC: 27.6 },
        { time: '14:00', rainMm: 26.0, tempC: 27.5 },
        { time: '15:00', rainMm: 16.4, tempC: 27.9 },
        { time: '16:00', rainMm: 9.8, tempC: 28.2 },
      ],
    };
  }
}

export async function fetchRecentUsgsEarthquakes(): Promise<{
  events: LiveSeismicEvent[];
  provenance: 'LIVE_PUBLIC_DATA' | 'SIMULATED_DEMONSTRATION_DATA';
}> {
  try {
    const url =
      'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=4.0&limit=4';
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const events: LiveSeismicEvent[] = (json.features ?? []).map(
      (f: {
        id: string;
        properties: { place: string; mag: number; time: number };
        geometry: { coordinates: [number, number, number] };
      }) => ({
        id: f.id,
        place: f.properties.place,
        magnitude: f.properties.mag,
        time: new Date(f.properties.time).toISOString(),
        lng: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
      })
    );
    return { events, provenance: 'LIVE_PUBLIC_DATA' };
  } catch {
    return { events: [], provenance: 'SIMULATED_DEMONSTRATION_DATA' };
  }
}
