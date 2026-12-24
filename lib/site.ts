/**
 * The site's main address, as shown on the landing page and in the privacy
 * policy. Moving to a new domain needs only NEXT_PUBLIC_SITE_DOMAIN in Vercel
 * and a redeploy; the whole order of steps is in docs/domain-uz.md.
 */
export const SITE_DOMAIN = process.env.NEXT_PUBLIC_SITE_DOMAIN?.trim() || "mirodil.site";
