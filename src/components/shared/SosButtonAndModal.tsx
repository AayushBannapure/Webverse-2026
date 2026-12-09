import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2, MapPin, PhoneCall, X } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { TRANSLATIONS } from '@/i18n/translations';
import { HAZARD_LIST } from '@/data/hazardRegistry';
import { HazardId, Incident } from '@/types/monsoonwatch';

export const SosButtonAndModal: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const language = useMonsoonStore((s) => s.language);
  const isDemoMode = useMonsoonStore((s) => s.isDemoMode);
  const submitSos = useMonsoonStore((s) => s.submitSos);
  const t = TRANSLATIONS[language];

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<HazardId | 'other'>('urban_flooding');
  const [locationText, setLocationText] = useState('Hindmata Junction, Parel, Mumbai');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 19.0052, lng: 72.8421 });
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'captured' | 'denied'>('idle');
  const [submittedIncident, setSubmittedIncident] = useState<Incident | null>(null);

  const requestGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setCoords({ lat, lng });
        setLocationText(`GPS (${lat}, ${lng})`);
        setGpsStatus('captured');
      },
      () => {
        setGpsStatus('denied');
      },
      { timeout: 6000 }
    );
  };

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
    const inc = await submitSos({
      incidentType: category,
      location: locationText.trim() || `GPS (${coords.lat}, ${coords.lng})`,
      latitude: coords.lat,
      longitude: coords.lng,
    });
    setSubmittedIncident(inc);
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'SOS could not be saved. Please try again.';
      setSubmitError(`${detail} If this is an immediate emergency, call 112 directly.`);
    } finally {
      setSubmitting(false);
    }
  };

  const closeAndReset = () => {
    setOpen(false);
    setSubmittedIncident(null);
    setGpsStatus('idle');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-center gap-2.5 bg-emergencyRed hover:bg-red-700 active:bg-red-800 text-white font-extrabold rounded-xl shadow-lg shadow-red-600/30 border-2 border-red-300 transition-colors focus-visible:ring-4 focus-visible:ring-red-300 ${
          compact ? 'px-4 py-2.5 text-sm' : 'w-full sm:w-auto px-6 py-4 text-base sm:text-lg'
        }`}
        aria-label={t.sos.buttonLabel}
      >
        <AlertOctagon className={compact ? 'w-5 h-5 shrink-0' : 'w-6 h-6 shrink-0'} aria-hidden="true" />
        <span>{compact ? t.sos.shortLabel : t.sos.buttonLabel}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-modal-title"
        >
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-emergencyRed text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AlertOctagon className="w-6 h-6" aria-hidden="true" />
                <h2 id="sos-modal-title" className="text-lg font-bold">
                  {t.sos.modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAndReset}
                aria-label={t.sos.cancel}
                className="p-1.5 rounded-lg hover:bg-red-700 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {isDemoMode && (
                <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-lg px-3.5 py-2.5 text-xs font-medium">
                  {t.sos.demoNotice}
                </div>
              )}

              <div className="bg-red-50 border border-red-200 text-red-950 rounded-lg p-3 text-xs leading-relaxed">
                <p className="font-semibold">{t.sos.disclaimer}</p>
                <p className="mt-1.5 flex items-center gap-1.5 font-medium">
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.sos.officialContacts}</span>
                </p>
              </div>

              {!submittedIncident ? (
                <>
                {submitError && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{submitError}</p>}
                <form onSubmit={handleConfirm} className="space-y-4">
                  <div>
                    <label htmlFor="sos-category" className="block text-sm font-semibold text-slate-800 mb-1">
                      {t.sos.categoryLabel}
                    </label>
                    <select
                      id="sos-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as HazardId | 'other')}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"
                    >
                      {HAZARD_LIST.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name[language]}
                        </option>
                      ))}
                      <option value="other">Other Emergency</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sos-location" className="block text-sm font-semibold text-slate-800 mb-1">
                      {t.sos.locationLabel}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="sos-location"
                        type="text"
                        required
                        value={locationText}
                        onChange={(e) => setLocationText(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={requestGps}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 shrink-0"
                      >
                        <MapPin className="w-4 h-4 text-emergencyRed" aria-hidden="true" />
                        <span>{gpsStatus === 'loading' ? t.sos.capturingGps : t.sos.useGps}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeAndReset}
                      className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {t.sos.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-lg bg-emergencyRed hover:bg-red-700 text-white text-sm font-bold shadow"
                    >
                      {submitting ? 'Sending…' : t.sos.confirmSubmit}
                    </button>
                  </div>
                </form>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 text-emerald-950">
                    <div className="flex items-center gap-2 font-bold text-base">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                      <span>{t.sos.successTitle}</span>
                    </div>
                    <p className="mt-2 text-sm">
                      ID: <span className="font-mono font-bold">{submittedIncident.id}</span>
                    </p>
                    <p className="mt-1 text-xs font-medium text-emerald-900">
                      {t.sos.assignedPriorityNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeAndReset}
                    className="w-full py-2.5 rounded-lg bg-midnight text-white text-sm font-semibold hover:bg-slateNavy"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
