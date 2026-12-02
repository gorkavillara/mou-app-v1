'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { HandArt } from '@/components/brand/HandArt';
import { HeatStrip } from '@/components/brand/HeatStrip';
import { MouLogo } from '@/components/brand/MouLogo';

const ERROR_MESSAGES: Record<string, string> = {
  no_access: 'Esta cuenta no tiene acceso al panel.',
};

export function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(ERROR_MESSAGES[params.get('error') ?? ''] ?? '');
  const [loading, setLoading] = useState(false);

  const next = params.get('next') ?? '/doctor';

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError('Credenciales incorrectas. Inténtalo de nuevo.');
      setLoading(false);
      return;
    }

    const me = await fetch('/api/auth/me', { cache: 'no-store' });
    if (me.status === 403) {
      await supabase.auth.signOut();
      setError(ERROR_MESSAGES.no_access);
      setLoading(false);
      return;
    }
    if (!me.ok) {
      setError('No se pudo verificar la sesión. Inténtalo de nuevo.');
      setLoading(false);
      return;
    }

    router.replace(next);
    router.refresh();
  }

  return (
    <div className="min-h-screen w-full bg-white grid lg:grid-cols-2 antialiased">
      <div className="flex flex-col px-6 sm:px-12 py-8">
        <header className="flex items-center justify-between gap-4 pb-5 border-b border-gray-200">
          <MouLogo />
          <HeatStrip className="w-32 sm:w-44" />
        </header>

        <div className="flex-1 flex items-center">
          <div className="w-full max-w-sm mx-auto py-12">
            <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] text-gray-900">
              ESTUDIO PILOTO <span className="text-brand-500">MOU</span>
            </h1>
            <p className="mt-4 text-[15px] font-medium leading-snug text-gray-700">
              Panel del médico · rehabilitación de la mano asistida por inteligencia artificial
            </p>
            {error && (
              <div className="mt-6 w-full bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            <form className="mt-8 space-y-4" onSubmit={handleLogin}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="email" className="block font-mono text-[11px] font-medium uppercase tracking-wide text-brand-600 ml-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    id="email"
                    autoComplete="username"
                    placeholder="javi@mou.local"
                    className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl text-[16px] text-gray-900 placeholder-gray-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="password" className="block font-mono text-[11px] font-medium uppercase tracking-wide text-brand-600 ml-1">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl text-[16px] text-gray-900 placeholder-gray-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !email || !password}
                  className="w-full h-12 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 disabled:bg-brand-300 text-white text-[16px] font-semibold rounded-xl flex items-center justify-center"
                >
                  {loading ? 'Iniciando…' : 'Iniciar sesión'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex items-center justify-center bg-[radial-gradient(closest-side,var(--color-brand-50),#fff)] border-l border-gray-100">
        <HandArt className="h-[72vh] max-h-[640px] w-auto" />
      </div>
    </div>
  );
}
