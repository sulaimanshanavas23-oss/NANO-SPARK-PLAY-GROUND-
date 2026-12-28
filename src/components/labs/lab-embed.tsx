"use client";

export function LabEmbed({
  url,
  name,
  onLoad,
  sandbox,
}: {
  url: string;
  name: string;
  onLoad?: () => void;
  sandbox?: string;
}) {
  return (
    <iframe
      src={url}
      title={`${name} interactive lab`}
      className="absolute inset-0 h-full w-full border-0 bg-white"
      onLoad={onLoad}
      loading="eager"
      sandbox={
        sandbox ??
        "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals allow-presentation"
      }
      allow="fullscreen; clipboard-write; accelerometer; gyroscope; autoplay; camera; microphone; xr-spatial-tracking"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
