export function publicWebsiteInput(value: string): string | null;
export function domainInput(value: string): string | null;
export const dnsTypes: readonly { type: number; name: string; meaning: string }[];
export function escapeHtml(value: string): string;
export function previewMetadata(title: string, description: string): string;
