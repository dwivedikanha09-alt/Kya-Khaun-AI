import { useState } from 'react';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackEmoji?: string;
}

export function DishImage({ src, alt, className = 'w-full h-44 object-cover', fallbackEmoji = '🍲' }: DishImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-inverse-surface via-on-surface to-primary text-inverse-on-surface p-4 text-center`}
        role="img"
        aria-label={alt}
      >
        <span className="text-4xl mb-1" aria-hidden="true">
          {fallbackEmoji}
        </span>
        <span className="font-label-sm text-label-sm opacity-90 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
