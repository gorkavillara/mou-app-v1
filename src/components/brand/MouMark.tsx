type MouMarkProps = {
  className?: string;
};

/**
 * Marca de Mou (identidad "Anatomía", la de la memoria del estudio): un dedo
 * de tres segmentos con sus articulaciones y el arco del ángulo en turquesa.
 */
export function MouMark({ className }: MouMarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M14.6 13.2 A10 10 0 0 1 24.4 16.6" stroke="#00A3A1" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path
        d="M9 34 L13 22 L25.5 14.5 L33 19.5"
        stroke="#0F1E2E"
        strokeWidth={3.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="22" r="4.2" fill="#00A3A1" stroke="#fff" strokeWidth={1.8} />
      <circle cx="25.5" cy="14.5" r="3.4" fill="#fff" stroke="#0F1E2E" strokeWidth={2.2} />
      <circle cx="33" cy="19.5" r="2.4" fill="#0F1E2E" />
    </svg>
  );
}
