import type { MetadataRoute } from 'next';
import { categories, products } from '@/data/catalog';
import { siteUrl } from '@/data/branding';
import { policies } from '@/data/content';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  const routes = ['/', '/shop', '/collections', '/about', '/contact', '/faq',
    ...categories.filter(category => products.some(product => product.categories.includes(category.slug))).map(category => '/collections/' + category.slug),
    ...products.map(product => '/product/' + product.slug),
    ...Object.keys(policies).map(slug => '/policies/' + slug)];
  return routes.map(route => ({ url: siteUrl + route }));
}
