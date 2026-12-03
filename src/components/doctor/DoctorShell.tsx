'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { HeatStrip } from '@/components/brand/HeatStrip';
import { MouLogo } from '@/components/brand/MouLogo';

type Doctor = { id: string; external_label: string };

export function DoctorShell({ doctor, children }: { doctor: Doctor; children: React.ReactNode }) {
  const router = useRouter();
  const supabase = createClient();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <MouLogo />
            <span className="hidden sm:inline font-mono text-[12px] font-medium tracking-[0.02em] text-brand-600 border-l border-gray-200 pl-3">
              Estudio piloto
            </span>
            <span className="text-sm text-gray-600 truncate">{doctor.external_label}</span>
          </div>
          <HeatStrip className="hidden md:block w-40 ml-auto" />
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-brand-600 disabled:opacity-50"
          >
            <LogOut size={16} />
            {loggingOut ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
