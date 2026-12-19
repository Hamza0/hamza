import Image from "next/image";

// Locally hosted vector marks from Devicon, SVG Logos and Simple Icons.
// GitHub, Next.js and OpenAI retain their monochrome identity. See docs/tech-icons.md.
type Tech = "react" | "nextdotjs" | "typescript" | "javascript" | "postgresql" | "wordpress" | "shopify" | "woocommerce" | "elementor" | "supabase" | "cloudflare" | "google" | "openai" | "docker" | "git" | "github" | "lovable";

const coreMarks: Record<string, readonly Tech[] | undefined> = {
  "TypeScript / JavaScript": ["typescript", "javascript"],
  "React / Next.js": ["react", "nextdotjs"],
  "SQL / PostgreSQL": ["postgresql"],
  "Git / GitHub": ["git", "github"],
  "Docker": ["docker"],
};

// Only explicit, relevant technologies. General business notes stay text-only.
const noteMarks: Record<string, Tech | undefined> = {
  "woocommerce-guest-checkout": "woocommerce",
  "shopify-estimated-delivery-dates": "shopify",
  "show-product-size-in-photos": "shopify",
  "switch-wordpress-developers": "wordpress",
  "business-email-not-receiving": "google",
  "shopify-local-delivery-missing": "shopify",
  "wordpress-stuck-in-maintenance-mode": "wordpress",
  "website-disappeared-from-google": "google",
  "lovable-website-not-on-google": "lovable",
  "website-maintenance-cost-canada": "wordpress",
  "woocommerce-local-pickup-missing": "woocommerce",
  "woocommerce-variation-out-of-stock": "woocommerce",
  "wordpress-critical-error-editing-page": "wordpress",
  "shopify-traffic-no-sales": "shopify",
  "website-redesign-redirect-map": "google",
  "ga4-more-leads-than-enquiries": "google",
  "chatgpt-search-small-business-visibility": "openai",
  "chatgpt-for-small-business-owners": "openai",
  "fix-existing-lovable-app": "lovable",
  "lovable-custom-domain-not-working": "lovable",
  "shopify-discount-code-not-working": "shopify",
  "shopify-checkout-payment-not-working": "shopify",
  "elementor-editor-not-loading": "elementor",
  "wordpress-critical-error-help": "wordpress",
  "wordpress-form-sent-but-no-email": "wordpress",
  "wordpress-slow-after-update": "wordpress",
  "woocommerce-payment-succeeded-order-pending": "woocommerce",
  "woocommerce-no-shipping-options": "woocommerce",
  "woocommerce-payment-methods-missing": "woocommerce",
  "cloudflare-error-522-website-down": "cloudflare",
  "google-business-profile-suspended": "google",
  "google-business-profile-address-change-help": "google",
  "google-business-profile-not-showing-maps": "google",
  "google-crawled-page-not-indexed": "google",
  "google-dangerous-site-warning": "google",
  "google-product-price-mismatch": "google",
  "why-google-shows-old-website-text": "google",
};

function Mark({ name, size = 16 }: { name: Tech; size?: number }) {
  const monochrome = name === "github" || name === "nextdotjs" || name === "openai";
  return <Image src={`/tech/${name}.svg`} alt="" aria-hidden="true" width={size} height={size} unoptimized className={`shrink-0 object-contain ${monochrome ? "dark:invert" : ""}`} />;
}

export function CoreSkillMark({ skill }: { skill: string }) {
  const marks = coreMarks[skill];
  return (
    <span aria-hidden="true" className="mt-0.5 flex h-[18px] w-[34px] shrink-0 items-center gap-1">
      {marks ? marks.map(name => <Mark key={name} name={name} size={15} />) : <span className="ml-1 size-1.5 rounded-full bg-muted-foreground/60" />}
    </span>
  );
}

export function NoteTechMark({ slug }: { slug: string }) {
  const name = noteMarks[slug];
  return name ? <Mark name={name} size={14} /> : null;
}
