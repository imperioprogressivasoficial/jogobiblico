import { CAST } from '../../data/cast';

/** Retrato redondo do Davi. */
export function Portrait({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`portrait portrait-circle ${className}`} style={{ width: size, height: size, background: 'radial-gradient(circle at 50% 30%, #fff8, transparent 60%), #f0b429' }} role="img" aria-label="Davi">
      <img src={CAST.davi} alt="" draggable={false} />
    </span>
  );
}
