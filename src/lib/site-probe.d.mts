export type RedirectStep = { url: string; status: number };
export type CertificateInfo = { subject: string; issuer: string; validFrom: string; validTo: string; daysRemaining: number; dateValid: boolean; hostnameMatches: boolean; trusted: boolean; protocol: string };
export type SeoSnapshot = { title: string; description: string; canonical: string; robots: string; h1Count: number; viewport: string; lang: string };
export type SiteProbeReport = { kind: "ssl" | "redirect" | "seo"; target: string; certificate?: CertificateInfo; steps?: RedirectStep[]; outcome?: string; metadata?: SeoSnapshot; truncated?: boolean; robotsHeader?: string };
export function parsePublicUrl(input: unknown): URL | null;
export function publicIPv4(ip: string): boolean;
export function runSiteProbe(kind: string, input: string, signal: AbortSignal): Promise<SiteProbeReport>;
