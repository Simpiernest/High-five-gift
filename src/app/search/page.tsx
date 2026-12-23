import type { Metadata } from 'next';
import { ShopPage } from '@/components/ShoppingPages';
export const metadata: Metadata = { title: 'Search', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim().slice(0, 120) : '';
  return <ShopPage key={query} query={query} search/>;
}
