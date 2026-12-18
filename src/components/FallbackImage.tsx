import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';

interface FallbackImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  /** Rendered in place of the image when it fails to load, so the broken-image icon and alt text never show. */
  fallback: ReactNode;
}

export default function FallbackImage({ src, fallback, onError, ...rest }: FallbackImageProps) {
  const [failed, setFailed] = useState(false);

  // A new src deserves a new attempt.
  useEffect(() => setFailed(false), [src]);

  if (failed) return <>{fallback}</>;
  return (
    <img
      {...rest}
      src={src}
      onError={e => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}
