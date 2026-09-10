/**
 * Builds an absolute URL for API route calls.
 *
 * On web, relative URLs like "/api/salary-changes" work natively because
 * the browser provides window.location.origin.
 *
 * On native (iOS/Android), relative URLs need the `origin` config in
 * app.json → expo-router plugin. But during development (Expo Go / dev
 * client), the origin may not be set, so we fall back to
 * EXPO_PUBLIC_API_ORIGIN env var, then to localhost.
 *
 * Usage:
 *   import { apiUrl } from "@/lib/api-url";
 *   const response = await fetch(apiUrl("/api/salary-changes"), { ... });
 */

const DEV_ORIGIN = "http://localhost:8081";

export function apiUrl(path: string): string {
  // If the path is already absolute, return as-is
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Ensure path starts with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // On web, window.location.origin is available
  if (typeof window !== "undefined" && window.location && window.location.origin) {
    return `${window.location.origin}${normalizedPath}`;
  }

  // On native, use the env var if set (production EAS Build sets this)
  const envOrigin = process.env.EXPO_PUBLIC_API_ORIGIN;
  if (envOrigin) {
    return `${envOrigin}${normalizedPath}`;
  }

  // Fallback: dev origin (Expo dev server)
  return `${DEV_ORIGIN}${normalizedPath}`;
}
