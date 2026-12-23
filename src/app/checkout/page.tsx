import type { Metadata } from 'next';
import { CheckoutPage } from '@/components/OrderPages';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ item?: string | string[]; quantity?: string | string[] }> }) {
  const { item, quantity } = await searchParams;
  return <CheckoutPage key={typeof item === 'string' ? item : 'cart'}
    item={typeof item === 'string' ? item : undefined} quantity={typeof quantity === 'string' ? quantity : undefined}/>;
}
