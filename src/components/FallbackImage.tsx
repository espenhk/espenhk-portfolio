import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';

interface FallbackImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  /** Rendered in place of the image when it fails to load, so the broken-image icon and alt text never show. */
  fallback: ReactNode;
}

export default function FallbackImage({ src, fallback, onError, ...rest }: FallbackImageProps) {
  // Keyed on src so a new src is retried without a render showing the old failure.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) return <>{fallback}</>;
  return (
    <img
      {...rest}
      src={src}
      onError={e => {
        setFailedSrc(src);
        onError?.(e);
      }}
    />
  );
}
