'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MouLogo } from '@/components/brand/MouLogo';
import { ExerciseAnimation } from '@/components/exercise-animation';
import type { PatientHomePayload } from './types';

type Props = {
  token: string;
} & PatientHomePayload;

const SPANISH_DAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

const SPANISH_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function formatToday(d = new Date()): string {
  const dayName = SPANISH_DAYS[d.getDay()];
  const month = SPANISH_MONTHS[d.getMonth()];
  return `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} ${d.getDate()} de ${month}`;
}

/**
 * UX-1 (surgeon, 2026-05-20): "MUCHOS SON MUY CORTOS!!!" — the patient-facing
 * dose must be spelled out in full ("3 series de 20 repeticiones, 4 veces al
 * día") rather than a raw total like "100 repeticiones". Singular/plural is
 * handled per quantity so "1 serie de 1 repetición, 1 vez al día" reads right.
 */
export function spellOutDose(
  sets: number,
  repsPerSet: number,
  sessionsPerDay: number,
): string {
  const seriesWord = sets === 1 ? 'serie' : 'series';
  const repWord = repsPerSet === 1 ? 'repetición' : 'repeticiones';
  const timesWord = sessionsPerDay === 1 ? 'vez al día' : 'veces al día';
  return `${sets} ${seriesWord} de ${repsPerSet} ${repWord}, ${sessionsPerDay} ${timesWord}`;
}

export function PatientHome({ token, patient, prescriptions, today }: Props) {
  const completed = today.sessions_completed;
  const target = today.sessions_target;
  const sessionLabel =
    completed >= target
      ? 'Sesión completada hoy'
      : `Sesión ${completed + 1} de ${target}`;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto w-full max-w-[520px] px-5 pt-8 pb-16">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-gray-200 pb-5">
          <MouLogo />
          <span className="text-[13px] text-gray-500" aria-label="Fecha de hoy">
            {formatToday()}
          </span>
        </header>

        {/* Progress headline */}
        <section className="mt-8" data-testid="patient-progress">
          <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-brand-600">
            Hoy
          </p>
          <h1 className="mt-1 text-[30px] font-semibold leading-tight tracking-[-0.03em]">
            {sessionLabel}
          </h1>
          <p className="mt-2 text-[15px] text-gray-600">
            Paciente <span className="font-mono font-medium text-gray-900">{patient.external_id}</span>
          </p>
        </section>

        {/* Prescriptions */}
        <section className="mt-8 space-y-4" data-testid="prescriptions-list">
          {prescriptions.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-gray-600">
              No tienes ejercicios prescritos hoy.
            </div>
          ) : (
            prescriptions.map((p) => {
              const doseText = spellOutDose(p.sets, p.reps_per_set, p.sessions_per_day);
              const exercise = p.exercise;
              return (
                <article
                  key={p.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5"
                  data-testid={`prescription-${p.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[19px] font-semibold tracking-tight">
                        {exercise?.name ?? 'Ejercicio'}
                      </h2>
                      <p
                        className="mt-1 text-[14px] font-semibold text-brand-600"
                        data-testid={`dose-${p.id}`}
                      >
                        {doseText}
                      </p>
                    </div>
                    {exercise?.code ? (
                      <ExerciseAnimation
                        exerciseCode={exercise.code}
                        className="h-16 w-16 shrink-0"
                      />
                    ) : null}
                  </div>
                  {exercise?.description ? (
                    <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
                      {exercise.description}
                    </p>
                  ) : null}
                  <div className="mt-5">
                    <Link
                      href={`/p/${token}/exercise/${p.id}`}
                      data-testid={`start-${p.id}`}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-[17px] font-semibold text-white transition hover:bg-brand-700 active:bg-brand-800"
                    >
                      Empezar
                      <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Footer summary */}
        <p className="mt-8 text-center text-[13px] text-gray-500">
          {completed === 0
            ? `Has hecho 0 sesiones hoy de ${target} previstas.`
            : `Has hecho ${completed} ${
                completed === 1 ? 'sesión' : 'sesiones'
              } hoy de ${target} previstas.`}
        </p>
      </div>
    </main>
  );
}
