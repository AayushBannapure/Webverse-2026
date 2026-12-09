import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  Flame,
  Info,
  Radio,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  DataProvenance,
  IncidentPriority,
  IncidentStatus,
  RiskLevel,
} from '@/types/monsoonwatch';
import { TRANSLATIONS } from '@/i18n/translations';
import { useMonsoonStore } from '@/store/useMonsoonStore';

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const styles: Record<RiskLevel, { cls: string; icon: React.ReactNode }> = {
    LOW: {
      cls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    MODERATE: {
      cls: 'bg-amber-100 text-amber-900 border-amber-300',
      icon: <Info className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    HIGH: {
      cls: 'bg-orange-100 text-orange-950 border-orange-400',
      icon: <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    SEVERE: {
      cls: 'bg-red-100 text-red-950 border-red-400 font-bold',
      icon: <Flame className="w-3.5 h-3.5" aria-hidden="true" />,
    },
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[level].cls}`}
    >
      {styles[level].icon}
      <span>{level} RISK</span>
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: IncidentPriority }> = ({ priority }) => {
  const lang = useMonsoonStore((s) => s.language);
  const label = TRANSLATIONS[lang].priorities[priority] ?? priority;

  const styles: Record<IncidentPriority, string> = {
    LOW: 'bg-slate-100 text-slate-800 border-slate-300',
    MODERATE: 'bg-sky-100 text-sky-900 border-sky-300',
    IMPORTANT: 'bg-amber-100 text-amber-950 border-amber-400 font-bold',
    HIGH: 'bg-orange-100 text-orange-950 border-orange-400 font-bold',
    CRITICAL: 'bg-red-600 text-white border-red-700 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs border ${styles[priority]}`}
    >
      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{label.toUpperCase()}</span>
    </span>
  );
};

export const StatusBadge: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const lang = useMonsoonStore((s) => s.language);
  const label = TRANSLATIONS[lang].statuses[status] ?? status;

  const styles: Record<IncidentStatus, string> = {
    REPORTED: 'bg-amber-50 text-amber-900 border-amber-300',
    UNDER_REVIEW: 'bg-sky-50 text-sky-900 border-sky-300',
    VERIFIED: 'bg-indigo-50 text-indigo-900 border-indigo-300',
    DISPATCHED: 'bg-cyan-100 text-cyan-950 border-cyan-400',
    ON_SCENE: 'bg-purple-100 text-purple-950 border-purple-400',
    RESOLVED: 'bg-emerald-100 text-emerald-950 border-emerald-400',
    DISMISSED: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      <Clock className="w-3 h-3" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const ProvenanceBadge: React.FC<{ provenance: DataProvenance; compact?: boolean }> = ({
  provenance,
  compact = false,
}) => {
  const lang = useMonsoonStore((s) => s.language);
  const label = TRANSLATIONS[lang].provenance[provenance] ?? provenance;

  const config: Record<DataProvenance, { cls: string; icon: React.ReactNode }> = {
    LIVE_PUBLIC_DATA: {
      cls: 'bg-emerald-950/90 text-emerald-200 border-emerald-600',
      icon: <Radio className="w-3 h-3 text-emerald-400" aria-hidden="true" />,
    },
    HISTORICAL_PUBLIC_DATA: {
      cls: 'bg-slate-800 text-slate-200 border-slate-600',
      icon: <Database className="w-3 h-3 text-slate-300" aria-hidden="true" />,
    },
    MODEL_DERIVED_OUTPUT: {
      cls: 'bg-cyan-950 text-cyan-200 border-cyan-600',
      icon: <Sparkles className="w-3 h-3 text-cyan-400" aria-hidden="true" />,
    },
    VERIFIED_OBSERVATION: {
      cls: 'bg-indigo-950 text-indigo-200 border-indigo-600',
      icon: <Eye className="w-3 h-3 text-indigo-300" aria-hidden="true" />,
    },
    SIMULATED_DEMONSTRATION_DATA: {
      cls: 'bg-amber-950 text-amber-200 border-amber-500',
      icon: <AlertTriangle className="w-3 h-3 text-amber-400" aria-hidden="true" />,
    },
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono tracking-tight border ${config[provenance].cls}`}
      title={label}
    >
      {config[provenance].icon}
      <span>{compact ? label.split(' ')[0] : label}</span>
    </span>
  );
};
