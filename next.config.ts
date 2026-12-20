import type { NextConfig } from "next";

const DEFAULT_API_BASE_URL = "http://localhost:8000/api";
const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const apiBaseUrl = rawApiBaseUrl || DEFAULT_API_BASE_URL;
const storageUrl = new URL(apiBaseUrl);
const allowLocalImageIp =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_IMAGE_ALLOW_LOCAL_IP === "true";

const storageProtocols: Array<"http" | "https"> = ["http", "https"];
const storageRemotePatterns = storageProtocols.map((protocol) => ({
  protocol,
  hostname: storageUrl.hostname,
  port: storageUrl.protocol === `${protocol}:` ? storageUrl.port : "",
  pathname: "/storage/**",
}));

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
    dangerouslyAllowLocalIP: allowLocalImageIp,
    remotePatterns: storageRemotePatterns,
  },
};

export default nextConfig;
