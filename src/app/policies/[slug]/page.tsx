import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RotateCw, Truck } from 'lucide-react';
import { policies } from '@/data/content';
import { InteriorHero } from '@/components/Interior';

type Props = { params: Promise<{ slug: string }> };
type Policy = keyof typeof policies;

const policyLinks = [
  { slug: 'delivery', title: 'Delivery & Returns' },
  { slug: 'privacy', title: 'Privacy Policy' },
  { slug: 'terms', title: 'Terms & Conditions' },
] as const;

const privacyHeadings = ['Information We Use', 'How WhatsApp Ordering Works', 'Your Data Choices'];

function getPolicy(slug: string) {
  return Object.hasOwn(policies, slug) ? policies[slug as Policy] : undefined;
}

export const dynamicParams = false;

export function generateStaticParams() { return Object.keys(policies).map(slug => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug === 'delivery' ? 'Delivery & Returns' : getPolicy(slug)?.title };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();
  const shipping = slug === 'delivery' || slug === 'returns';
  const title = slug === 'delivery' ? 'Delivery & Returns' : policy.title;
  const image = shipping ? '/images/delivery-box.webp' : slug === 'privacy' ? '/images/privacy-shield.webp' : undefined;
  const description = shipping ? 'What to know about delivery, pickup and returns.' : slug === 'privacy' ? 'How we collect and use your information.' : 'What to know before placing your order.';

  return <div className="interior-page policy-page">
    <nav className="shell policy-nav" aria-label="Store policies">{policyLinks.map(link => <Link key={link.slug} href={'/policies/' + link.slug}
      aria-current={(shipping && link.slug === 'delivery') || slug === link.slug ? 'page' : undefined}>{link.title}</Link>)}</nav>
    <InteriorHero title={title} description={description} crumbs={[{ label: title }]} image={image} variant={image ? 'symbol' : 'satin'}/>
    <div className="shell interior-body">
      {shipping ? <div className="policy-grid">
        {slug === 'delivery' && <section className="policy-card"><Truck/><div><h2>Delivery</h2>
          <ul>{policies.delivery.paragraphs.map(paragraph => <li key={paragraph}>{paragraph}</li>)}</ul>
        </div></section>}
        <section className="policy-card"><RotateCw/><div><h2>Returns</h2>
          <ul>{policies.returns.paragraphs.map(paragraph => <li key={paragraph}>{paragraph}</li>)}</ul>
        </div></section>
      </div> : <div className="policy-article">
        {policy.paragraphs.map((paragraph, index) => <section key={paragraph}>
          {slug === 'privacy' && <h2>{index + 1}. {privacyHeadings[index]}</h2>}
          <p>{paragraph}</p>
        </section>)}
      </div>}
      <p className="content-footer">Have a question? <Link href="/contact">Contact HighFive</Link></p>
    </div>
  </div>;
}
