import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { categories } from '@/data/catalog';
import { InteriorHero, ServiceStrip } from '@/components/Interior';

export const metadata: Metadata = { title: 'Jewellery Collections' };

export default function Page() {
  return <div className="interior-page collections-page">
    <InteriorHero title="Our Collections" description="Explore our curated jewellery and gift collections." crumbs={[{ label: 'Collections' }]}/>
    <div className="shell interior-body">
      <div className="collection-tiles">{categories.map(category => <Link className="collection-tile" key={category.slug} href={'/collections/' + category.slug}>
        <img src={'/images/' + category.slug + '.webp'} alt={category.alt}/>
        <div><h2>{category.name}</h2><span>Explore Collection <ArrowRight size={15}/></span></div>
      </Link>)}</div>
      <ServiceStrip/>
    </div>
  </div>;
}
