import React, { useMemo, useState } from 'react';
import { Activity, CloudRain, RefreshCw, ShieldAlert, Wind } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { CASCADE_RELATIONSHIPS } from '@/engines/cascadeEngine';
import { RiskBadge, ProvenanceBadge } from '@/components/shared/StatusBadges';

const riskOrder = { SEVERE: 4, HIGH: 3, MODERATE: 2, LOW: 1 } as const;

export const CitizenRiskOutlook: React.FC = () => {
  const predictions = useMonsoonStore((state) => state.predictions);
  const liveWeather = useMonsoonStore((state) => state.liveWeather);
  const refreshPublicFeeds = useMonsoonStore((state) => state.refreshPublicFeeds);
  const [refreshing, setRefreshing] = useState(false);

  const orderedPredictions = useMemo(
    () => [...predictions].sort((a, b) => riskOrder[b.riskLevel] - riskOrder[a.riskLevel]),
    [predictions],
  );
  const rainfallCascade = CASCADE_RELATIONSHIPS.filter((relationship) => relationship.primaryHazard === 'extreme_rainfall');
  const rainfallIsElevated = Boolean(liveWeather && (
    liveWeather.precipitationMmHr >= 30 || liveWeather.precipitation24hMm >= 120
  ));

  const refresh = async () => {
    setRefreshing(true);
    try {
      await refreshPublicFeeds();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-blue-200 bg-white p-5 sm:p-6 space-y-4" aria-labelledby="citizen-risk-outlook-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-blue-900"><Activity className="h-5 w-5"/><h2 id="citizen-risk-outlook-title" className="text-lg font-extrabold">Local Risk Outlook</h2></div>
          <p className="mt-1 text-xs text-slate-500">Pilot monitoring zones in the Mumbai demonstration area · Not a personal GPS-based forecast</p>
        </div>
        <button type="button" onClick={() => void refresh()} disabled={refreshing} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}/>{refreshing ? 'Updating…' : 'Refresh outlook'}
        </button>
      </div>

      {liveWeather ? (
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-900">Current weather snapshot</span>
            <ProvenanceBadge provenance={liveWeather.provenance} compact />
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><p className="text-xs text-slate-500">Temperature</p><p className="text-lg font-bold text-slate-900">{liveWeather.temperatureC.toFixed(1)}°C</p></div>
            <div><p className="text-xs text-slate-500">Rain now</p><p className="text-lg font-bold text-slate-900">{liveWeather.precipitationMmHr.toFixed(1)} mm/h</p></div>
            <div><p className="text-xs text-slate-500">Humidity</p><p className="text-lg font-bold text-slate-900">{liveWeather.humidityPct}%</p></div>
            <div><p className="text-xs text-slate-500">Wind gust</p><p className="text-lg font-bold text-slate-900">{liveWeather.windGustKmh.toFixed(0)} km/h</p></div>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">Source: {liveWeather.source} · Updated {new Date(liveWeather.fetchedAt).toLocaleString()}</p>
          {liveWeather.hourlyForecast.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-bold text-slate-700">Upcoming hourly rainfall (forecast)</p><div className="grid grid-cols-3 sm:grid-cols-6 gap-2">{liveWeather.hourlyForecast.slice(0, 6).map((hour) => <div key={hour.time} className="rounded-lg bg-white border border-slate-200 p-2 text-center"><p className="text-[11px] text-slate-500">{hour.time}</p><CloudRain className="mx-auto my-1 h-4 w-4 text-blue-600"/><p className="text-xs font-bold text-slate-900">{hour.rainMm.toFixed(1)}</p><p className="text-[10px] text-slate-500">mm</p></div>)}</div></div>}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Weather outlook is loading. Use Refresh outlook to request the latest available public feed.</div>
      )}

      <div>
        <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-amber-600"/><h3 className="font-bold text-slate-900">Area risk indicators</h3></div>
        <p className="mt-1 text-xs text-slate-500">A transparent heuristic susceptibility score using rainfall inputs and fixed pilot-zone terrain characteristics. It is not a calibrated probability.</p>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {orderedPredictions.slice(0, 4).map((prediction) => (
            <article key={prediction.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-bold text-slate-900">{prediction.geographicArea}</span><RiskBadge level={prediction.riskLevel}/></div>
              <p className="mt-2 text-xs text-slate-600">Confidence: {prediction.confidence} · {prediction.impactWindowLabel}</p>
              <p className="mt-2 text-[11px] text-slate-500">{prediction.contributingFactors.slice(1, 3).map((factor) => `${factor.factor}: ${factor.detail}`).join(' · ')}</p>
              <div className="mt-2"><ProvenanceBadge provenance={prediction.dataProvenance} compact/></div>
            </article>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-2"><Wind className="h-4 w-4 text-amber-800"/><h3 className="text-sm font-bold text-amber-950">Possible cascading hazards</h3></div>
        <p className="mt-1 text-xs text-amber-900">These are conditional relationships, not predictions that the next hazard will occur.</p>
        {rainfallIsElevated ? (
          <div className="mt-3 space-y-2">{rainfallCascade.slice(0, 2).map((relationship) => <div key={relationship.id} className="rounded-lg bg-white/70 p-3"><p className="text-sm font-semibold text-amber-950">Heavy rainfall → {relationship.secondaryHazard.replaceAll('_', ' ')}</p><p className="mt-1 text-xs text-amber-900">{relationship.explanation}</p><p className="mt-1 text-[11px] text-amber-800">Relevant condition: {relationship.supportingConditions}</p></div>)}</div>
        ) : (
          <p className="mt-2 text-xs text-amber-900">No elevated rainfall trigger is currently indicated by the available weather snapshot. Other hazards can still occur independently.</p>
        )}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">This information is decision support only. Data may be delayed, incomplete or unavailable; the monitored pilot zones are not a substitute for your actual location. Follow official IMD, CWC and local-authority advisories. If you are in immediate danger in India, call 112.</p>
    </section>
  );
};
