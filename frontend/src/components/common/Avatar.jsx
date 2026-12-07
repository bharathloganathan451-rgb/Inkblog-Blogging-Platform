import { resolveMediaUrl } from '../../utils/formatters';

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export default function Avatar({ src, name = 'User', size = 'md', className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';

  const resolved = resolveMediaUrl(src);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        loading="lazy"
        className={`${sizeClass} rounded-full object-cover ring-1 ring-stone-200 bg-stone-100 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} rounded-full bg-slate-900 text-stone-50 font-semibold flex items-center justify-center ring-1 ring-slate-200 shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
}
