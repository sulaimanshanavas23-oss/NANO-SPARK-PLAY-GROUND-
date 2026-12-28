import path from "node:path";
import type { NextConfig } from "next";

const LAB_FRAME_ORIGINS = [
  "https://byte-sized-algorithms.vercel.app",
  "https://christmas-electronics.vercel.app",
  "https://designed-to-scale.vercel.app",
  "https://electronics-101-six.vercel.app",
  "https://engx3d.com",
  "https://eshaanjain26.github.io",
  "https://fable-rover.vercel.app",
  "https://how-its-wired.vercel.app",
  "https://learn-arduino-red.vercel.app",
  "https://learn-esp32.vercel.app",
  "https://mlcrunch.app",
  "https://os-visualized.vercel.app",
  "https://protocol-explorer-alpha.vercel.app",
  "https://robot-build-lab.space.fast",
  "https://robotics-lab-app.vercel.app",
  "https://robotics-lab-ten.vercel.app",
  "https://roverkit.vercel.app",
  "https://spark-to-wheels.vercel.app",
  "https://testit3d.com",
  "https://well-kept-secrets.vercel.app",
  "https://well-structured-queries.vercel.app",
  "https://wokwi.com",
];

function buildCsp() {
  const isDev = process.env.NODE_ENV !== "production";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  let supabaseConnect = "";
  if (supabaseUrl) {
    try {
      const url = new URL(supabaseUrl);
      supabaseConnect = ` ${url.origin} ${url.origin.replace(/^https:/, "wss:")}`;
    } catch {
      supabaseConnect = "";
    }
  }

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://ajax.googleapis.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' https://formsubmit.co https://*.googleapis.com https://*.gstatic.com${supabaseConnect}${isDev ? " ws: wss:" : ""}`,
    `frame-src 'self' ${LAB_FRAME_ORIGINS.join(" ")}`,
    "worker-src 'self' blob:",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async headers() {
    const csp = buildCsp();
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
