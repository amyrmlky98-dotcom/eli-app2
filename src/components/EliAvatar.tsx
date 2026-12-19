interface EliAvatarProps {
  size?: 'sm' | 'md' | 'lg';
}

export function EliAvatar({size = 'sm'}: EliAvatarProps) {
  const dimensions =
    size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : size === 'md'
        ? 'w-10 h-10 rounded-xl'
        : 'w-8 h-8 rounded-xl';

  const iconSize = size === 'lg' ? 30 : size === 'md' ? 22 : 18;

  return (
    <div
      className={`${dimensions} bg-amber-warm text-white flex items-center justify-center shrink-0 select-none shadow-sm`}
      aria-hidden="true"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3C6.9 3 3 6.58 3 11.1C3 13.66 4.28 15.96 6.32 17.44L5.55 20.65C5.47 20.98 5.81 21.25 6.11 21.09L9.68 19.16C10.42 19.32 11.2 19.4 12 19.4C17.1 19.4 21 15.82 21 11.3C21 6.78 17.1 3 12 3Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="9.25" cy="10.75" r="1.15" fill="currentColor" />
        <circle cx="14.75" cy="10.75" r="1.15" fill="currentColor" />
        <path
          d="M9.4 13.8C10.1 14.65 11.02 15.05 12 15.05C12.98 15.05 13.9 14.65 14.6 13.8"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
