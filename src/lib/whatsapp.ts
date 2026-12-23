import { z } from 'zod';
import { type CartLine, cartItems, subtotal } from '@/context/Store';
import { money } from '@/data/catalog';
import { whatsappNumber } from '@/data/branding';

export function localDate() {
  const today = new Date();
  return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
}

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100),
  phone: z.string().trim().max(30).refine(value => /^[+\d\s().-]+$/.test(value) && /^\d{9,15}$/.test(value.replace(/\D/g, '')), 'Enter a valid phone number.'),
  method: z.enum(['Delivery', 'Pickup']),
  area: z.string().trim().max(160),
  date: z.string().refine(value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= localDate()), 'Choose today or a future date.'),
  customization: z.string().trim().max(400),
  notes: z.string().trim().max(400),
}).refine(value => value.method === 'Pickup' || value.area.length >= 2, {
  path: ['area'],
  message: 'Enter your town or delivery area.',
});

export type CheckoutDetails = z.infer<typeof checkoutSchema>;

export function orderMessage(cart: CartLine[], details: CheckoutDetails) {
  const items = cartItems(cart);
  const lines = items.map(({ product, quantity, customization }) => [
    product.name + ' (' + product.sku + ')',
    'Quantity: ' + quantity,
    'Line subtotal: ' + money(product.price * quantity),
    customization && 'Item customization: ' + customization,
  ].filter(Boolean).join('\n'));

  return [
    'Hello HighFive Supply Store!\n\nI’d like to place an order:',
    ...lines,
    [
      'Order subtotal: ' + money(subtotal(cart)),
      'Name: ' + (details.name.trim() || 'To be provided'),
      'Phone: ' + (details.phone.trim() || 'To be provided'),
      'Fulfilment: ' + details.method,
      details.method === 'Delivery' && 'Delivery area: ' + (details.area.trim() || 'To be confirmed'),
      'Preferred date: ' + (details.date || 'Flexible'),
      details.customization.trim() && 'Customization: ' + details.customization.trim(),
      details.notes.trim() && 'Notes: ' + details.notes.trim(),
      items.some(({ product }) => product.portrait) && 'I’ll share the portrait for my personalized item in this chat.',
    ].filter(Boolean).join('\n'),
    'Please confirm availability, delivery charges or pickup details, and payment arrangements. Thank you!',
  ].join('\n\n');
}

export function whatsappLink(message: string) {
  return whatsappNumber ? 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message) : undefined;
}

export function trackWhatsAppClick(source: 'contact' | 'custom' | 'order' | 'newsletter' | 'floating') {
  window.dispatchEvent(new CustomEvent('highfive:whatsapp-click', { detail: { source } }));
  const analytics = window as Window & { gtag?: (type: string, name: string, data: { source: string }) => void };
  analytics.gtag?.('event', 'whatsapp_click', { source });
}
