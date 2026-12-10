import { publicWebUrl } from "./lead-contact";

export const SOCIAL_CHANNELS = ["instagram", "facebook", "tiktok"] as const;
type SocialChannel = (typeof SOCIAL_CHANNELS)[number];

const domains = {
  instagram: ["instagram.com", "www.instagram.com", "m.instagram.com"],
  facebook: ["facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com", "mbasic.facebook.com", "fb.com", "www.fb.com"],
  tiktok: ["tiktok.com", "www.tiktok.com", "m.tiktok.com"],
};

function channelForHost(host: string): SocialChannel | undefined {
  return SOCIAL_CHANNELS.find((channel) => domains[channel].includes(host));
}

const instagramReserved = /^(accounts|about|api|challenge|developer|direct|directory|explore|legal|oauth|p|press|privacy|reel|reels|share|stories|terms|tv|web)$/i;
const facebookReserved = /^(about|ads|business|checkpoint|device|flx|dialog|events|groups|help|home|l\.php|login|login\.php|oauth|recover|safety|marketplace|pages|people|photo|photos|plugins|privacy|profile\.php|reel|reels|search|settings|share|sharer|sharer\.php|stories|watch)$/i;
const handle = /^[A-Za-z0-9_][A-Za-z0-9._]{0,29}$/;
const facebookSlug = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

export function publicSocialUrl(channel: SocialChannel, value: string | undefined | null, allowHandle = true): string | null {
  const input = value?.trim();
  if (!input || input.length > 280) return null;
  if (allowHandle && (input.startsWith("@") || (!input.includes(".") && !input.includes("/") && !input.includes(":")) ||
      (channel === "instagram" && !/\.(com|net|org|ar|io|co)(\b|$)/i.test(input) && !input.includes("/") && !input.includes(":")))) {
    const account = input.replace(/^@/, "");
    if (channel === "instagram" && handle.test(account) && !instagramReserved.test(account)) return `https://www.instagram.com/${account}/`;
    if (channel === "facebook" && facebookSlug.test(account) && !facebookReserved.test(account)) return `https://www.facebook.com/${account}`;
    if (channel === "tiktok" && handle.test(account)) return `https://www.tiktok.com/@${account}`;
    return null;
  }

  const link = publicWebUrl(input);
  if (!link) return null;
  const url = new URL(link);
  if (channelForHost(url.hostname) !== channel || url.port) return null;
  const path = url.pathname.replace(/\/$/, "");
  if (channel === "instagram") {
    const name = path.slice(1);
    return handle.test(name) && !instagramReserved.test(name) ? `https://www.instagram.com/${name}/` : null;
  }
  if (channel === "tiktok") {
    const name = path.startsWith("/@") ? path.slice(2) : "";
    return handle.test(name) ? `https://www.tiktok.com/@${name}` : null;
  }
  const id = url.searchParams.get("id");
  if (path === "/profile.php") return id && /^\d{5,30}$/.test(id) ? `https://www.facebook.com/profile.php?id=${id}` : null;
  const people = path.match(/^\/people\/([A-Za-z0-9._-]+)\/(\d{5,30})$/);
  if (people) return `https://www.facebook.com/people/${people[1]}/${people[2]}`;
  const slug = path.slice(1);
  return facebookSlug.test(slug) && !facebookReserved.test(slug) ? `https://www.facebook.com/${slug}` : null;
}

export function businessWebsiteUrl(value?: string | null): string | null {
  const link = publicWebUrl(value);
  if (!link) return null;
  const host = new URL(link).hostname.replace(/\.$/, "");
  return /(^|\.)(instagram\.com|facebook\.com|fb\.com|fb\.me|tiktok\.com|wa\.me|whatsapp\.com|m\.me)$/.test(host) ? null : link;
}

export function leadPublicChannels(lead: {
  website?: string | null;
  instagram?: string | null;
  scrapedInstagram?: string | null;
  facebook?: string | null;
  scrapedFacebook?: string | null;
  tiktok?: string | null;
}) {
  const legacy = (channel: SocialChannel) => publicSocialUrl(channel, lead.website, false);
  return {
    website: businessWebsiteUrl(lead.website),
    instagram: publicSocialUrl("instagram", lead.instagram) ?? publicSocialUrl("instagram", lead.scrapedInstagram) ?? legacy("instagram"),
    facebook: publicSocialUrl("facebook", lead.facebook) ?? publicSocialUrl("facebook", lead.scrapedFacebook) ?? legacy("facebook"),
    tiktok: publicSocialUrl("tiktok", lead.tiktok) ?? legacy("tiktok"),
  };
}
