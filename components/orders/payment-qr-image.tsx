/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";

type PaymentQrImageProps = {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
};

export function PaymentQrImage({ src, fallbackSrc, alt, className }: PaymentQrImageProps) {
  const [activeSrc, setActiveSrc] = useState(src);

  useEffect(() => {
    setActiveSrc(src);
  }, [src]);

  return (
    <img
      src={activeSrc}
      alt={alt}
      width={320}
      height={320}
      className={className}
      onError={() => {
        if (activeSrc !== fallbackSrc) {
          setActiveSrc(fallbackSrc);
        }
      }}
    />
  );
}
