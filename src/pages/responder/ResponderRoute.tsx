import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CommandCenter } from '@/pages/responder/CommandCenter';
import { ShieldCommandCentre } from '@/components/responder/ShieldCommandCentre';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

type AccessState = 'loading' | 'signed-out' | 'allowed' | 'denied';

export const ResponderRoute: React.FC = () => {
  const location = useLocation();
  const [access, setAccess] = useState<AccessState>(DEMO_MODE ? 'allowed' : isSupabaseConfigured ? 'loading' : 'denied');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(!DEMO_MODE && !isSupabaseConfigured ? 'Supabase is not configured. Set the Supabase URL and anon key, apply supabase_schema.sql, and restart the app.' : '');

  useEffect(() => {
    if (DEMO_MODE) return;
    if (!isSupabaseConfigured || !supabase) { setAccess('denied'); return; }
    let alive = true;
    const verify = async (userId: string | null) => {
      if (!userId) {
        if (alive) setAccess('signed-out');
        return;
      }
      const { data, error } = await supabase!
        .from('responder_profiles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();
      if (!alive) return;
      if (error || !data) {
        setAccess('denied');
        setMessage('This account is not registered as an authorized responder. Contact the system administrator.');
        await supabase!.auth.signOut();
        return;
      }
      setAccess('allowed');
    };
    void supabase.auth.getSession().then(({ data }) => verify(data.session?.user.id ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer the profile query until the auth callback releases Supabase's internal lock.
      window.setTimeout(() => { void verify(session?.user.id ?? null); }, 0);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMessage(error.message);
    setBusy(false);
  };

  if (access === 'allowed') {
    return <>
      {!DEMO_MODE && isSupabaseConfigured && <div className="fixed bottom-4 right-4 z-50"><button onClick={() => void supabase?.auth.signOut()} className="rounded-lg bg-slate-800 border border-slate-600 text-white text-xs px-3 py-2 shadow-lg">Sign out responder</button></div>}
      {location.pathname.endsWith('/shield') ? <ShieldCommandCentre /> : <CommandCenter />}
    </>;
  }

  return <main className="min-h-screen bg-midnight text-slate-100 flex items-center justify-center p-5">
    <form onSubmit={signIn} className="w-full max-w-md rounded-2xl border border-slate-700 bg-slateNavy p-6 space-y-4">
      <div><p className="text-cyan-300 text-xs font-bold tracking-widest">RAKSHAQ / COMMAND</p><h1 className="text-2xl font-bold mt-2">Responder sign in</h1><p className="text-sm text-slate-400 mt-1">Authorized personnel only. Sign in with your provisioned responder account.</p></div>
      {access === 'loading' && <p className="text-sm text-slate-300">Checking responder session…</p>}
      {message && <p role="alert" className="text-sm text-amber-200 bg-amber-950/40 border border-amber-800 rounded-lg p-3">{message}</p>}
      {access !== 'loading' && isSupabaseConfigured && <>
        <label className="block text-sm">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-600 p-3" /></label>
        <label className="block text-sm">Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-600 p-3" /></label>
        <button disabled={busy} className="w-full rounded-lg bg-cyan-400 text-slate-950 font-bold p-3 disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in'}</button>
      </>}
      <p className="text-xs text-slate-500">Citizen incident submission is public. Incident details and responder controls require an authorized account.</p>
    </form>
  </main>;
};
