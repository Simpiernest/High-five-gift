import Link from 'next/link';
import { BadgeCheck, Diamond, Gift, HandHeart, Headphones, ShieldCheck, Truck } from 'lucide-react';
import type { ReactNode } from 'react';

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb">
    <ol><li><Link href="/">Home</Link></li>
      {items.map(({ label, href }) => <li key={label}>
        <span aria-hidden="true">›</span>
        {href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}
      </li>)}
    </ol>
  </nav>;
}

export function InteriorHero({ title, description, crumbs, image, variant = 'satin' }: {
  title: ReactNode;
  description?: ReactNode;
  crumbs: readonly Crumb[];
  image?: string;
  variant?: 'satin' | 'jewellery' | 'gift' | 'symbol';
}) {
  return <header className={'interior-hero interior-' + variant}>
    {image && <div className="interior-art" aria-hidden="true"><img src={image} alt="" fetchPriority="high"/></div>}
    <div className="shell interior-hero-copy">
      <Breadcrumbs items={crumbs}/>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  </header>;
}

const shopBenefits = [
  { Icon: Diamond, label: 'Premium Quality', body: 'Pieces chosen with care' },
  { Icon: Gift, label: 'Personalization', body: 'Custom gifts made for you' },
  { Icon: Truck, label: 'Nationwide Delivery', body: 'Across Ghana' },
  { Icon: BadgeCheck, label: 'Trusted Service', body: 'Support for your order' },
];

const cartBenefits = [
  { Icon: ShieldCheck, label: 'Order Review', body: 'Check your details before sending' },
  { Icon: Truck, label: 'Nationwide Delivery', body: 'Across Ghana' },
  { Icon: HandHeart, label: 'Returns & Exchanges', body: 'Ask about your item' },
  { Icon: Headphones, label: 'Customer Support', body: 'Get help with your order' },
];

export function ServiceStrip({ cart = false }: { cart?: boolean }) {
  return <ul className="interior-services" aria-label={cart ? 'Ordering information' : 'Shopping at HighFive'}>
    {(cart ? cartBenefits : shopBenefits).map(({ Icon, label, body }) => <li key={label}>
      <Icon aria-hidden="true"/><strong>{label}</strong><span>{body}</span>
    </li>)}
  </ul>;
}
