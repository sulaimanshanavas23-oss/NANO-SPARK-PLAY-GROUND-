"use client";

export function LabEmbed({
  url,
  name,
  onLoad,
}: {
  url: string;
  name: string;
  onLoad?: () => void;
}) {
  return (
    <iframe
      src={url}
      title={`${name} interactive lab`}
      className="absolute inset-0 h-full w-full border-0 bg-white"
      onLoad={onLoad}
      loading="eager"
      allow="fullscreen; clipboard-write; accelerometer; gyroscope; autoplay; camera; microphone; xr-spatial-tracking"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
