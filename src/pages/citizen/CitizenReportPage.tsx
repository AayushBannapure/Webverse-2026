import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle2, MapPin } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { TRANSLATIONS } from '@/i18n/translations';
import { HAZARD_LIST, HAZARD_REGISTRY } from '@/data/hazardRegistry';
import { HazardId, Incident } from '@/types/monsoonwatch';

const PRESET_LOCATIONS = [
  { label: 'Hindmata Junction, Parel', lat: 19.0048, lng: 72.8424 },
  { label: 'Sion–Kurla Low-Lying Crossing', lat: 19.0434, lng: 72.8647 },
  { label: 'Andheri Subway West', lat: 19.1197, lng: 72.8464 },
  { label: 'Ghatkopar Hillside Road', lat: 19.0992, lng: 72.9154 },
];

export const CitizenReportPage: React.FC = () => {
  const language = useMonsoonStore((s) => s.language);
  const submitIncident = useMonsoonStore((s) => s.submitIncident);
  const t = TRANSLATIONS[language];

  const [step, setStep] = useState(1);
  const [incidentType, setIncidentType] = useState<HazardId | 'other'>('urban_flooding');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Hindmata Junction, Parel, Mumbai');
  const [coords, setCoords] = useState({ lat: 19.0048, lng: 72.8424 });
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdIncident, setCreatedIncident] = useState<Incident | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Only image files (PNG, JPG, WebP) are permitted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image exceeds the 5 MB limit.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const detectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      setCoords({ lat, lng });
      setLocation(`GPS (${lat}, ${lng})`);
    });
  };

  const goNext = () => {
    setErrorMsg('');
    if (step === 2 && description.trim().length < 8) {
      setErrorMsg(t.report.validationError);
      return;
    }
    if (step === 3 && location.trim().length < 3) {
      setErrorMsg(t.report.validationError);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
    const catName =
      incidentType === 'other' ? 'Emergency Incident' : HAZARD_REGISTRY[incidentType].name[language];
    const generated = await submitIncident({
      incidentType,
      title: title.trim() || `${catName} — ${location.split(',')[0]}`,
      description: description.trim(),
      location: location.trim(),
      latitude: coords.lat,
      longitude: coords.lng,
      imageUrl: imagePreview,
    });
    setCreatedIncident(generated);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Report could not be saved. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdIncident) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white border border-emerald-300 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="w-8 h-8 shrink-0" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold">{t.report.successTitle}</h1>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <div className="text-xs font-semibold text-emerald-800 uppercase">
            {t.report.incidentIdLabel}
          </div>
          <div className="text-2xl font-mono font-extrabold text-emerald-950 mt-1">
            {createdIncident.id}
          </div>
        </div>
        <p className="text-sm text-slate-700">
          Your report is now visible in the Responder Command Center for review and resource allocation.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/my-reports"
            className="px-5 py-2.5 rounded-xl bg-midnight text-white font-semibold text-sm hover:bg-slateNavy"
          >
            {t.report.trackCta}
          </Link>
          <Link
            to="/shelters"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50"
          >
            {t.landing.sheltersCta}
          </Link>
        </div>
      </div>
    );
  }

  const steps = [t.report.step1, t.report.step2, t.report.step3, t.report.step4, t.report.step5];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t.report.title}</h1>
        {/* Stepper */}
        <ol className="mt-4 grid grid-cols-5 gap-2" aria-label="Report progress">
          {steps.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <li
                key={label}
                className={`rounded-lg px-2 py-2 text-center text-xs font-semibold border ${
                  active
                    ? 'bg-midnight text-white border-midnight'
                    : done
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                <span className="block font-mono">{num}</span>
                <span className="hidden sm:block truncate mt-0.5">{label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        {errorMsg && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-300 text-red-900 text-sm">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <h2 className="font-bold text-slate-900">{t.report.selectDisaster}</h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {HAZARD_LIST.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setIncidentType(h.id)}
                  className={`text-left p-3.5 rounded-xl border transition ${
                    incidentType === h.id
                      ? 'border-midnight bg-sky-50 ring-2 ring-midnight'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900">{h.name[language]}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{h.shortDescription[language]}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="inc-title" className="block text-sm font-semibold text-slate-800 mb-1">
                Short Summary (Optional)
              </label>
              <input
                id="inc-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Road waterlogging near bus depot"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="inc-desc" className="block text-sm font-semibold text-slate-800 mb-1">
                {t.report.describeLabel} *
              </label>
              <textarea
                id="inc-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.report.describePlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="inc-loc" className="block text-sm font-semibold text-slate-800 mb-1">
                {t.report.locationLabel} *
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="inc-loc"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.report.locationPlaceholder}
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={detectGps}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold"
                >
                  <MapPin className="w-4 h-4 text-emergencyRed" aria-hidden="true" />
                  <span>{t.report.detectLocation}</span>
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-2">Quick Sector Presets:</div>
              <div className="flex flex-wrap gap-2">
                {PRESET_LOCATIONS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setLocation(p.label);
                      setCoords({ lat: p.lat, lng: p.lng });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-800">
              {t.report.attachPhoto}
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-8 cursor-pointer hover:bg-slate-50">
              <Camera className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-700">Click to select an image</span>
              <span className="text-xs text-slate-500 mt-1">{t.report.photoHint}</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
            </label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Uploaded incident preview"
                className="max-h-48 rounded-xl border border-slate-200 object-cover"
              />
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm">
            <h2 className="font-bold text-slate-900 text-base">{t.report.step5}</h2>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div>
                <span className="text-slate-500">Category:</span>{' '}
                <span className="font-semibold">
                  {incidentType === 'other' ? 'Other' : HAZARD_REGISTRY[incidentType].name[language]}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Location:</span>{' '}
                <span className="font-semibold">{location}</span> ({coords.lat}, {coords.lng})
              </div>
              <div>
                <span className="text-slate-500">Description:</span>{' '}
                <span className="font-medium">{description}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 disabled:opacity-40"
          >
            {t.report.back}
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={goNext}
              className="px-5 py-2.5 rounded-xl bg-midnight text-white text-sm font-semibold hover:bg-slateNavy"
            >
              {t.report.next}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-emergencyRed text-white text-sm font-bold hover:bg-red-700 shadow"
            >
              {submitting ? 'Submitting…' : t.report.submit}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
