import type { Metadata } from 'next';
import { ContactPage } from '@/components/ContentPages';
export const metadata: Metadata = { title: 'Contact HighFive' };
export default async function Page({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  return <ContactPage custom={(await searchParams).topic === 'custom'}/>;
}
