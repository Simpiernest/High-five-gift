'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getProduct, type Product } from '@/data/catalog';
import type { CheckoutDetails } from '@/lib/whatsapp';

export type OrderDraft = {
  message: string;
  details: CheckoutDetails;
  checkoutPath: string;
  requiresPortrait: boolean;
  portraitNames: string[];
};

export type CartLine = { slug: string; quantity: number; customization: string };
export const MAX_QUANTITY = 99;

function clampQuantity(value: number) {
  return Number.isFinite(value) ? Math.max(1, Math.min(MAX_QUANTITY, Math.trunc(value))) : 1;
}

type Store = {
  cart: CartLine[];
  wishlist: string[];
  hydrated: boolean;
  portraits: Partial<Record<string, File>>;
  setPortrait: (slug: string, portrait: File | null) => void;
  orderDraft: OrderDraft | null;
  setOrderDraft: (orderDraft: OrderDraft) => void;
  directOrder: Pick<CartLine, 'slug' | 'customization'> | null;
  setDirectOrder: (order: Pick<CartLine, 'slug' | 'customization'>) => void;
  add: (product: Product, quantity: number, customization?: string) => void;
  setQuantity: (line: CartLine, quantity: number) => void;
  remove: (line: CartLine) => void;
  toggleWish: (slug: string) => void;
  markHydrated: () => void;
};

const isSameLine = (left: CartLine, right: CartLine) =>
  left.slug === right.slug && left.customization === right.customization;

export function cartKey(line: CartLine) {
  return JSON.stringify([line.slug, line.customization]);
}

export function cartItems(cart: CartLine[]) {
  return cart.flatMap(line => {
    const product = getProduct(line.slug);
    return product && product.availability !== 'unavailable' ? [{ ...line, product }] : [];
  });
}

export function subtotal(cart: CartLine[]) {
  return cartItems(cart).reduce((total, line) => total + line.quantity * line.product.price, 0);
}

export const useStore = create<Store>()(persist((set) => ({
  cart: [],
  wishlist: [],
  hydrated: false,
  portraits: {},
  setPortrait: (slug, portrait) => set(state => {
    const portraits = { ...state.portraits };
    if (portrait) portraits[slug] = portrait;
    else delete portraits[slug];
    return { portraits };
  }),
  orderDraft: null,
  setOrderDraft: orderDraft => set({ orderDraft }),
  directOrder: null,
  setDirectOrder: directOrder => set({ directOrder }),
  add: (product, quantity, customization = '') => {
    if (product.availability === 'unavailable') return;
    const line = {
      slug: product.slug,
      quantity: clampQuantity(quantity),
      customization: product.personalized ? customization.trim().slice(0, 400) : '',
    };
    set(({ cart }) => ({
      cart: cart.some(existing => isSameLine(existing, line))
        ? cart.map(existing => isSameLine(existing, line)
          ? { ...existing, quantity: clampQuantity(existing.quantity + line.quantity) }
          : existing)
        : [...cart, line],
    }));
  },
  setQuantity: (line, quantity) => set(({ cart }) => ({
    cart: cart.map(existing => isSameLine(existing, line)
      ? { ...existing, quantity: clampQuantity(quantity) }
      : existing),
  })),
  remove: line => set(({ cart }) => ({ cart: cart.filter(existing => !isSameLine(existing, line)) })),
  toggleWish: slug => set(({ wishlist }) => ({
    wishlist: wishlist.includes(slug) ? wishlist.filter(saved => saved !== slug) : [...wishlist, slug],
  })),
  markHydrated: () => set({ hydrated: true }),
}), {
  name: 'highfive-shopping-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: ({ cart, wishlist }) => ({ cart, wishlist }),
  skipHydration: true,
}));


