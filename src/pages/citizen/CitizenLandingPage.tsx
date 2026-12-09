import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, MapPin, Phone, ShieldCheck, Umbrella } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { SosButtonAndModal } from '@/components/shared/SosButtonAndModal';
import { CitizenRiskOutlook } from '@/components/shared/CitizenRiskOutlook';
import { ProvenanceBadge } from '@/components/shared/StatusBadges';

export const CitizenLandingPage: React.FC = () => {
  const language = useMonsoonStore((s) => s.language);
  const alerts = useMonsoonStore((s) => s.alerts);
  const liveWeather = useMonsoonStore((s) => s.liveWeather);
  const refreshPublicFeeds = useMonsoonStore((s) => s.refreshPublicFeeds);

  useEffect(() => {
    if (!liveWeather) void refreshPublicFeeds();
  }, [liveWeather, refreshPublicFeeds]);

  useEffect(() => {
    const refreshTimer = window.setInterval(() => { void refreshPublicFeeds(); }, 15 * 60 * 1000);
    return () => window.clearInterval(refreshTimer);
  }, [refreshPublicFeeds]);

  const copy = {
    en: {
      eyebrow: 'EMERGENCY ASSISTANCE', title: 'Are you or someone nearby in danger?',
      subtitle: 'Get help, find a safer place, or contact emergency services. You do not need to understand the map or dashboard.',
      sosTitle: 'I NEED EMERGENCY HELP', sosText: 'Request assistance and share your location if you can.',
      call: 'Call emergency services', callSub: 'India emergency number · 112',
      safe: 'Find a safe place', safeSub: 'Look for nearby listed shelters and relief centres.',
      status: 'Local safety information', warnings: 'Current public alerts', noAlerts: 'No public alerts are currently listed for this area.',
      data: 'Weather information', updated: 'Last updated', menuHint: 'More options', menuText: 'Report an incident, track a report, view the map and read safety guidance from the Menu.',
      notDispatch: 'If someone is in immediate danger, call 112. This website does not dispatch emergency services.',
    },
    hi: {
      eyebrow: 'आपातकालीन सहायता', title: 'क्या आप या आपके आस-पास कोई खतरे में है?',
      subtitle: 'मदद प्राप्त करें, सुरक्षित स्थान खोजें या आपातकालीन सेवाओं से संपर्क करें। आपको नक्शा या डैशबोर्ड समझने की ज़रूरत नहीं है।',
      sosTitle: 'मुझे आपातकालीन मदद चाहिए', sosText: 'सहायता का अनुरोध करें और संभव हो तो अपना स्थान साझा करें।',
      call: 'आपातकालीन सेवाओं को कॉल करें', callSub: 'भारत का आपातकालीन नंबर · 112',
      safe: 'सुरक्षित स्थान खोजें', safeSub: 'आस-पास के सूचीबद्ध आश्रय और राहत केंद्र देखें।',
      status: 'स्थानीय सुरक्षा जानकारी', warnings: 'वर्तमान सार्वजनिक चेतावनियाँ', noAlerts: 'इस क्षेत्र के लिए फिलहाल कोई सार्वजनिक चेतावनी सूचीबद्ध नहीं है।',
      data: 'मौसम की जानकारी', updated: 'अंतिम अपडेट', menuHint: 'अन्य विकल्प', menuText: 'मेन्यू से घटना की रिपोर्ट करें, रिपोर्ट की स्थिति देखें, नक्शा खोलें और सुरक्षा निर्देश पढ़ें।',
      notDispatch: 'यदि कोई तत्काल खतरे में है, तो 112 पर कॉल करें। यह वेबसाइट आपातकालीन सेवाएँ नहीं भेजती है।',
    },
    mr: {
      eyebrow: 'आपत्कालीन मदत', title: 'तुम्ही किंवा जवळची व्यक्ती धोक्यात आहात का?',
      subtitle: 'मदत मिळवा, सुरक्षित ठिकाण शोधा किंवा आपत्कालीन सेवांशी संपर्क साधा. नकाशा किंवा डॅशबोर्ड समजून घेण्याची गरज नाही.',
      sosTitle: 'मला आपत्कालीन मदत हवी आहे', sosText: 'मदतीची विनंती करा आणि शक्य असल्यास तुमचे ठिकाण शेअर करा.',
      call: 'आपत्कालीन सेवांना कॉल करा', callSub: 'भारताचा आपत्कालीन क्रमांक · 112',
      safe: 'सुरक्षित ठिकाण शोधा', safeSub: 'जवळची नोंदणीकृत निवारा केंद्रे आणि मदत केंद्रे पहा.',
      status: 'स्थानिक सुरक्षा माहिती', warnings: 'सध्याचे सार्वजनिक इशारे', noAlerts: 'या भागासाठी सध्या कोणताही सार्वजनिक इशारा नोंदवलेला नाही.',
      data: 'हवामान माहिती', updated: 'शेवटचे अपडेट',
      menuHint: 'इतर पर्याय', menuText: 'मेनूमधून घटनेची नोंद करा, अहवालाचा मागोवा घ्या, नकाशा पहा आणि सुरक्षा सूचना वाचा.',
      notDispatch: 'कोणी तातडीच्या धोक्यात असल्यास 112 वर कॉल करा. ही वेबसाइट आपत्कालीन सेवा पाठवत नाही.',
    },
  }[language];

  return (
    <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8">
      <section className="pt-2 sm:pt-5 text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1.5 text-xs font-bold tracking-wide text-blue-900">
          <ShieldCheck className="w-4 h-4" /> {copy.eyebrow}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14243a] leading-tight">{copy.title}</h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">{copy.subtitle}</p>
      </section>

      <section className="rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-7 shadow-sm text-center space-y-3">
        <div className="flex justify-center"><SosButtonAndModal /></div>
        <p className="text-sm text-slate-600">{copy.sosText}</p>
        <div className="max-w-md mx-auto rounded-xl bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-900 leading-relaxed">
          <strong>Important:</strong> {copy.notDispatch}
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-3 sm:gap-4">
        <a href="tel:112" className="group flex items-center gap-4 rounded-2xl bg-[#14243a] text-white p-5 hover:bg-[#203854] focus-visible:outline-offset-4">
          <span className="w-12 h-12 rounded-xl bg-white/10 grid place-items-center shrink-0"><Phone className="w-6 h-6" /></span>
          <span className="flex-1 min-w-0"><span className="block font-bold text-base">{copy.call}</span><span className="block text-sm text-slate-300 mt-1">{copy.callSub}</span></span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </a>
        <Link to="/shelters" className="group flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-5 hover:border-blue-300 hover:bg-blue-50/40">
          <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-900 grid place-items-center shrink-0"><Umbrella className="w-6 h-6" /></span>
          <span className="flex-1 min-w-0"><span className="block font-bold text-base text-slate-900">{copy.safe}</span><span className="block text-sm text-slate-600 mt-1">{copy.safeSub}</span></span>
          <ArrowRight className="w-5 h-5 text-slate-500 shrink-0" />
        </Link>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-600" /><h2 className="font-bold text-lg text-slate-900">{copy.warnings}</h2></div>
        {alerts.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700"><CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /><p>{copy.noAlerts}</p></div>
        ) : (
          <div className="space-y-3">{alerts.slice(0, 2).map((alert) => <article key={alert.id} className="rounded-xl border border-amber-200 bg-amber-50 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-amber-950">{alert.title[language]}</strong><ProvenanceBadge provenance={alert.provenance} compact /></div><p className="mt-2 text-sm text-amber-950">{alert.description[language]}</p><p className="mt-2 text-xs text-amber-900">{alert.geographicArea} · {alert.source}</p></article>)}</div>
        )}
      </section>



      <CitizenRiskOutlook />

      <section className="rounded-2xl border border-slate-200 bg-[#eef3f8] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[#14243a]"><MapPin className="w-5 h-5" /><h2 className="font-bold">{copy.menuHint}</h2></div>
        <p className="text-sm text-slate-700 mt-2 leading-relaxed">{copy.menuText}</p>
      </section>
    </div>
  );
};
