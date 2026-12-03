import { MouMark } from './MouMark';

type MouLogoProps = {
  /** Show the "mou" wordmark next to the mark. */
  withWordmark?: boolean;
  className?: string;
};

/** Marca + palabra "mou", como en la cabecera de la memoria del estudio. */
export function MouLogo({ withWordmark = true, className }: MouLogoProps) {
  return (
    <span className={`inline-flex items-center gap-[9px] ${className ?? ''}`}>
      <MouMark className="h-[34px] w-[34px]" />
      {withWordmark && (
        <span className="text-[22.67px] font-semibold leading-none tracking-[-0.04em] text-gray-900">
          mou
        </span>
      )}
    </span>
  );
}
