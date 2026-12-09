import { useEffect } from 'react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { loadSharedIncidents, subscribeToSharedIncidents } from '@/services/incidentSync';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export function IncidentSyncBridge() {
  const mergeIncident = useMonsoonStore((state) => state.mergeIncident);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const load = async () => {
      try {
        const items = await loadSharedIncidents();
        if (active) items.forEach(mergeIncident);
      } catch (error) {
        console.error('[MONSOONWATCH] Incident sync load failed:', error);
      }
    };

    if (!isSupabaseConfigured || DEMO_MODE) {
      void load();
      unsubscribe = subscribeToSharedIncidents(mergeIncident);
    } else if (supabase) {
      // Do not query private incident rows until Supabase has restored an authorized session.
      void supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        if (data.session) {
          void load();
          unsubscribe = subscribeToSharedIncidents(mergeIncident);
        }
      });
      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        unsubscribe?.();
        unsubscribe = undefined;
        if (session) {
          void load();
          unsubscribe = subscribeToSharedIncidents(mergeIncident);
        }
      });
      return () => {
        active = false;
        unsubscribe?.();
        authListener.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [mergeIncident]);
  return null;
}
