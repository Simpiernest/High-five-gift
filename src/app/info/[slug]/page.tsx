import { notFound, permanentRedirect } from 'next/navigation';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === 'shipping') permanentRedirect('/policies/delivery');
  if (slug === 'privacy' || slug === 'terms') permanentRedirect('/policies/' + slug);
  notFound();
}
