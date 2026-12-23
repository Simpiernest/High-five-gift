import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductPage } from '@/components/ShoppingPages';
import { getProduct, products } from '@/data/catalog';
import { siteUrl, storeName } from '@/data/branding';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() { return products.map(({ slug }) => ({ id: slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).id);
  if (!product) return {};
  const image = { url: product.images[0].src, alt: product.images[0].alt };

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: '/product/' + product.slug },
    openGraph: { title: product.name, description: product.description, type: 'website', siteName: storeName, images: [image] },
    twitter: { card: 'summary_large_image', title: product.name, description: product.description, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  const product = getProduct((await params).id);
  if (!product) notFound();
  const listing = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: product.images.map(image => (siteUrl ?? '') + image.src),
    brand: { '@type': 'Brand', name: storeName },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'GHS',
      price: (product.price / 100).toFixed(2),
      ...(siteUrl && { url: siteUrl + '/product/' + product.slug }),
      ...(product.availability !== 'confirm' && { availability: 'https://schema.org/' + (product.availability === 'in-stock' ? 'InStock' : 'OutOfStock') }),
    },
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listing).replace(/</g, '\\u003c') }}/>
    <ProductPage product={product}/>
  </>;
}

