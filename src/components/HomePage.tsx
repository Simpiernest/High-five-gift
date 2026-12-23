'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ClipboardList, Diamond, Gift, MessageCircle, ShieldCheck, ShoppingBag, SlidersHorizontal, Truck, WandSparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { categories, getCategory, products } from '@/data/catalog';
import { socialLinks } from '@/data/branding';
import { Button } from '@/components/ui/button';
import { Heading, Photo, WhatsAppButton } from '@/components/StoreUI';
import { ProductCard } from '@/components/ShoppingPages';
import { ScrollReveal } from '@/components/MotionUI';

const slides = [
  {
    first: 'Jewellery That', second: 'Tells', gold: 'Your Story.',
    description: 'Discover elegant jewellery, meaningful personalized gifts and timeless accessories for every special moment.',
    image: '/images/hero.webp', alt: 'Gold portrait pendant and King bracelet arranged on cream satin',
    primary: 'Shop Collection', href: '/shop', position: 'jewellery',
  },
  {
    first: 'A Gift Made', second: 'Just', gold: 'for You.',
    description: 'Turn a favourite photo into a personal keepsake with our custom jewellery and gifts.',
    image: '/images/gift-box.webp', alt: 'Black HighFive gift box tied with a gold ribbon',
    primary: 'Shop Personalized Gifts', href: '/collections/personalized-gifts', position: 'gifts',
  },
  {
    first: 'Better', second: '', gold: 'Together.',
    description: 'Find matching jewellery sets that bring your look together.',
    image: '/images/king-set.webp', alt: 'Matching gold-coloured chain and King bracelet',
    primary: 'Shop Jewellery Sets', href: '/collections/jewellery-sets', position: 'sets',
  },
] as const;

const benefits = [
  { icon: Diamond, title: 'Premium Quality', text: 'Jewellery chosen with care.' },
  { icon: WandSparkles, title: 'Personalized Options', text: 'Custom orders for special moments.' },
  { icon: Truck, title: 'Nationwide Delivery', text: 'Delivery across Ghana.' },
  { icon: ShieldCheck, title: 'Trusted Service', text: 'Order support on WhatsApp.' },
];

const steps = [
  { icon: ShoppingBag, title: 'Browse & Add to Cart', text: 'Explore our collections and choose your favourite items.' },
  { icon: ClipboardList, title: 'Fill in Your Details', text: 'Provide your name, delivery area and any customization.' },
  { icon: MessageCircle, title: 'Order on WhatsApp', text: 'Send your order to us so we can confirm availability and delivery.' },
];

export function CategoryGrid() {
  return <div className="category-grid">{categories.map(category => <Link className="category-card" key={category.slug} href={'/collections/' + category.slug}>
    <Photo src={'/images/' + category.slug + '.webp'} alt={category.alt}/>
    <span>{category.name}<ArrowRight size={16}/></span>
  </Link>)}</div>;
}

export function HomePage() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const slide = slides[active];
  const best = products.filter(product => product.bestseller);
  const newest = products.filter(product => product.addedOn).sort((a, b) => (b.addedOn ?? '').localeCompare(a.addedOn ?? '')).slice(0, 4);
  const instagram = socialLinks.find(link => link.name === 'Instagram')?.url;

  return <>
    <section className={'hero hero-' + slide.position} aria-label="HighFive collections">
      <motion.div key={slide.position} className="hero-visual" initial={active > 0 && !reduced ? { opacity: .55 } : false}
        animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .45 }}>
        <Photo src={slide.image} alt={slide.alt} eager/>
      </motion.div>
      <div className="shell hero-inner">
        <motion.div className="hero-copy" key={slide.position} initial={active > 0 && !reduced ? { opacity: .45 } : false}
          animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .35 }}>
          <p className="hero-kicker">Jewellery · Personalized Gifts · Accessories</p>
          <h1>{slide.first}<br/>{slide.second && slide.second + ' '}<em>{slide.gold}</em></h1>
          <p className="hero-description">{slide.description}</p>
          <div className="hero-actions">
            <Button asChild><Link href={slide.href}><ShoppingBag size={19}/>{slide.primary}<ArrowRight size={16}/></Link></Button>
            <Button asChild variant="outline"><Link href={active === 1 ? '/shop' : '/collections/personalized-gifts'}><Gift size={19}/>{active === 1 ? 'Browse All Jewellery' : 'Explore Personalized Gifts'}</Link></Button>
          </div>
          <div className="hero-benefits"><span><Diamond/> Premium Quality</span><span><SlidersHorizontal/> Customizable Gifts</span><span><Truck/> Nationwide Delivery</span></div>
        </motion.div>
        <div className="hero-dots" aria-label="Choose a collection">{slides.map((item, index) =>
          <button key={item.position} type="button" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}
            aria-label={item.primary + ' slide'} aria-pressed={active === index}/>)}</div>
      </div>
    </section>
    <div className="shell home-content">
      <section className="home-section" id="categories">
        <Heading title="Shop by Category">Explore our collections and find the perfect piece for yourself or a loved one.</Heading>
        <ScrollReveal><CategoryGrid/></ScrollReveal>
      </section>
      <section className="home-section">
        <Heading title="Featured Products">Discover a personalized keepsake or a matching jewellery set.</Heading>
        <div className="featured-grid">{products.filter(product => product.featured).map(product => <ProductCard key={product.slug} product={product} featured/>)}</div>
      </section>
      {best.length > 0 && <section className="home-section"><Heading title="Best-selling Products"/><div className="product-grid">{best.map(product => <ProductCard key={product.slug} product={product}/>)}</div></section>}
      <section className="gift-banner">
        <div className="gift-visual"><Photo src="/images/gift-box.webp" alt="Black HighFive gift box with a gold bow"/></div>
        <div className="gift-copy">
          <h2><em>Personalized Gifts</em><br/>Made Just for You.</h2>
          <p>Turn special moments into lasting keepsakes with our custom jewellery and gift items.</p>
          <WhatsAppButton message="Hello HighFive Supply Store! I’d like to discuss a custom gift order." source="custom">Create Your Custom Order <ArrowRight size={16}/></WhatsAppButton>
        </div>
      </section>
      {newest.length > 0 && <section className="home-section"><Heading title="New Arrivals"/><div className="product-grid">{newest.map(product => <ProductCard key={product.slug} product={product}/>)}</div></section>}
      <section className="home-section order-section">
        <Heading title="How to Order">Get your favourite piece in 3 simple steps.</Heading>
        <ol className="order-steps">{steps.map(({ icon: Icon, title, text }, index) => <li key={title}>
          <span className="step-icon"><Icon/></span><div><h3>{index + 1}. {title}</h3><p>{text}</p></div>
        </li>)}</ol>
      </section>
      <section className="benefits-strip">
        <h2>Why Shop<br/> With HighFive?</h2>
        {benefits.map(({ icon: Icon, title, text }) => <div key={title}><h3><Icon/>{title}</h3><p>{text}</p></div>)}
      </section>
      {instagram && <section className="home-section">
        <Heading title="HighFive on Instagram"/>
        <a className="instagram-preview" href={instagram} rel="noopener noreferrer" target="_blank">
          {['necklaces', 'personalized-gifts', 'jewellery-sets'].map(slug => <Photo key={slug} src={'/images/' + slug + '.webp'} alt={getCategory(slug)?.alt ?? ''}/>)}
          <span>Follow HighFive on Instagram <ArrowRight size={16}/></span>
        </a>
      </section>}
      <section className="whatsapp-banner">
        <MessageCircle aria-hidden="true"/>
        <div><h2>Have a Question or Custom Order?</h2><p>Chat with us on WhatsApp. We’re happy to help!</p></div>
        <WhatsAppButton source="contact" message="Hello HighFive Supply Store! I have a question.">Message Us on WhatsApp <ArrowRight size={16}/></WhatsAppButton>
      </section>
    </div>
  </>;
}

