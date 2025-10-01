'use client';

interface VideoEmbedProps {
  src: string;
  title: string;
}

export function VideoEmbed({ src, title }: VideoEmbedProps) {
  return (
    <iframe
      src={src}
      className="w-full h-full border-0"
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      title={title}
      loading="lazy"
      onError={(e) => {
        const iframe = e.target as HTMLIFrameElement;
        iframe.style.display = 'none';
        const errorDiv = document.createElement('div');
        errorDiv.className = 'w-full h-full flex items-center justify-center bg-muted';
        errorDiv.innerHTML = 'Video unavailable';
        iframe.parentNode?.appendChild(errorDiv);
      }}
    />
  );
}