type HeatStripProps = {
  className?: string;
};

/** Franja con la escala de calor de la memoria del estudio. Decorativa. */
export function HeatStrip({ className }: HeatStripProps) {
  return (
    <span
      aria-hidden
      className={`block h-1.5 rounded-full bg-[linear-gradient(90deg,var(--color-heat-100),var(--color-heat-200)_25%,var(--color-heat-300)_50%,var(--color-heat-400)_75%,var(--color-heat-500))] ${className ?? ''}`}
    />
  );
}
