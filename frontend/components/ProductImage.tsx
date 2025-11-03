"use client";

import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  imageUrl?: string;
  productName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ProductImage({
  imageUrl,
  productName,
  size = 'md',
  className = '',
}: ProductImageProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Size configurations
  const sizes = {
    sm: { width: 80, height: 80, iconSize: 32 },
    md: { width: 150, height: 150, iconSize: 48 },
    lg: { width: 300, height: 300, iconSize: 64 },
  };

  const { width, height, iconSize } = sizes[size];

  // If no image URL or error, show placeholder
  if (!imageUrl || imageError) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg ${className}`}
        style={{ width, height }}
      >
        <Package size={iconSize} className="text-gray-400" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-lg bg-gray-100 ${className}`} style={{ width, height }}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-pulse bg-gray-200 w-full h-full" />
        </div>
      )}
      
      {/* Using regular img tag for external S3 images - simpler and more reliable */}
      <img
        src={imageUrl}
        alt={productName}
        width={width}
        height={height}
        className="object-cover w-full h-full"
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setImageError(true);
          setIsLoading(false);
        }}
      />
    </div>
  );
}

