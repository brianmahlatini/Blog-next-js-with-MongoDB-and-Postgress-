'use client';

import { useEffect, useRef } from 'react';

interface VideoEmbedProps {
  src: string;
  title: string;
}

export default function VideoEmbed({ src, title }: VideoEmbedProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleError = () => {
      if (iframeRef.current && containerRef.current) {
        iframeRef.current.style.display = 'none';
        const errorDiv = document.createElement('div');
        errorDiv.className = 'w-full h-full flex items-center justify-center bg-muted';
        errorDiv.innerHTML = 'Video unavailable';
        containerRef.current.appendChild(errorDiv);
      }
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener('error', handleError);
      return () => iframe.removeEventListener('error', handleError);
    }
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full">
      <iframe
        ref={iframeRef}
        src={src}
        className="w-full h-full border-0"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        title={title}
        loading="lazy"
      />
    </div>
  );
}