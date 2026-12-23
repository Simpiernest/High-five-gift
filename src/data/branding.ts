export const storeName = 'HighFive Supply Store';
export const storeDescription = 'Discover elegant jewellery, meaningful personalized gifts and timeless accessories, with nationwide delivery in Ghana.';

const configuredNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[\s()+-]/g, '') ?? '';
export const whatsappNumber = /^[1-9]\d{7,14}$/.test(configuredNumber) ? configuredNumber : '';

export const siteUrl = (() => {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? '');
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.origin;
  } catch {
    return undefined;
  }
})();

function socialUrl(value?: string) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export const socialLinks = [
  { name: 'Instagram', url: socialUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
  { name: 'Facebook', url: socialUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL) },
  { name: 'TikTok', url: socialUrl(process.env.NEXT_PUBLIC_TIKTOK_URL) },
  { name: 'YouTube', url: socialUrl(process.env.NEXT_PUBLIC_YOUTUBE_URL) },
];

export const business = {
  phone: process.env.NEXT_PUBLIC_STORE_PHONE,
  hours: process.env.NEXT_PUBLIC_STORE_HOURS,
  location: process.env.NEXT_PUBLIC_STORE_LOCATION,
};
