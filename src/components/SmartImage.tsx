'use client';

import Image from 'next/image';
import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export default function SmartImage({
  src,
  alt,
  className = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
}: SmartImageProps) {
  const [imgSrc, setImgSrc] = useState(src || '/images/standard-container.jpg');

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== '/images/standard-container.jpg') {
          setImgSrc('/images/standard-container.jpg');
        }
      }}
      className={`object-cover ${className}`}
    />
  );
}
