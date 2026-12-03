"use client";

export function LabEmbed({ url, name }: { url: string; name: string }) {
  return (
    <iframe
      src={url}
      title={`${name} interactive lab`}
      className="h-full w-full border-0 bg-white"
      allow="fullscreen; clipboard-write; accelerometer; gyroscope; autoplay; camera; microphone; xr-spatial-tracking"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
