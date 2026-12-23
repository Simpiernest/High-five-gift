import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ShopPage } from '@/components/ShoppingPages';
import { categories, getCategory } from '@/data/catalog';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() { return categories.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params).slug);
  return category ? { title: category.name, description: 'Explore ' + category.name.toLowerCase() + ' from HighFive Supply Store in Ghana.' } : {};
}

export default async function Page({ params }: Props) {
  const category = getCategory((await params).slug);
  if (!category) notFound();
  return <ShopPage key={category.slug} category={category.slug}/>;
}

