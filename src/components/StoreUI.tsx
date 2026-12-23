'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight, Camera, ChevronDown, Crown, Diamond, Heart, House, Menu, MessageCircle,
  Music2, Search, ShieldCheck, ShoppingBag, ShoppingCart, Truck, X, Youtube, Facebook,
} from 'lucide-react';
import { availabilityLabels, categories, money, type Product } from '@/data/catalog';
import { socialLinks } from '@/data/branding';
import { cartItems, MAX_QUANTITY, useStore } from '@/context/Store';
import { trackWhatsAppClick, whatsappLink } from '@/lib/whatsapp';
import { Button } from '@/components/ui/button';
import { Overlay } from '@/components/MotionUI';
import { CartSummary, CartRows } from '@/components/OrderPages';

const shoppingLinks = [
  { href: '/', text: 'Home' },
  { href: '/shop', text: 'Shop' },
  { href: '/collections', text: 'Collections' },
  { href: '/about', text: 'About' },
  { href: '/contact', text: 'Contact' },
];

export function StoreHydration() {
  useEffect(() => { Promise.resolve(useStore.persist?.rehydrate()).finally(() => useStore.getState().markHydrated()); }, []);
  return null;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return <Link className={'brand' + (footer ? ' brand-footer' : '')} href="/" aria-label="HighFive Supply Store home">
    <span className="monogram" aria-hidden="true"><Crown size={19} strokeWidth={1.8}/>H</span>
    <span className="brand-word">HIGHFIVE<span>SUPPLY STORE</span></span>
  </Link>;
}

export function Photo({ src, alt, className, eager }: {
  src: string; alt: string; className?: string; eager?: boolean;
}) {
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async"/>;
}

export function SearchForm({ defaultQuery = '', nav = false, afterSubmit }: {
  defaultQuery?: string; nav?: boolean; afterSubmit?: () => void;
}) {
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    router.push('/search' + (query ? '?q=' + encodeURIComponent(query) : ''));
    afterSubmit?.();
  }

  return <form action="/search" className="search-form" role="search" onSubmit={submit}>
    <label className="sr-only" htmlFor={nav ? 'nav-query' : 'catalog-query'}>Search jewellery</label>
    <input id={nav ? 'nav-query' : 'catalog-query'} type="search" name="q" defaultValue={defaultQuery} maxLength={120}
      placeholder="Search jewellery and gifts" autoFocus={nav}/>
    <Button type="submit"><Search size={17}/>Search</Button>
  </form>;
}

function NavigationLink({ link, active }: { link: typeof shoppingLinks[number]; active: boolean }) {
  const [open, setOpen] = useState(false);
  const dropdown = link.href === '/shop' || link.href === '/collections';
  return <div className="nav-item" onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.querySelector('button')?.focus(); } }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <Link className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined} href={link.href} onClick={() => setOpen(false)}>{link.text}</Link>
    {dropdown && <button type="button" className="nav-caret" aria-label={link.text + ' categories'} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={14}/></button>}
    {dropdown && open && <div className="nav-dropdown">{categories.map(category => <Link key={category.slug}
      onClick={() => setOpen(false)} href={'/collections/' + category.slug}>{category.name}</Link>)}</div>}
  </div>;
}

export function Header() {
  const path = usePathname();
  const [overlay, setOverlay] = useState<'menu' | 'search' | 'cart'>();
  const cart = useStore(state => state.cart);
  const count = cartItems(cart).reduce((total, line) => total + line.quantity, 0);
  const close = () => setOverlay(undefined);

  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="announcement">
      <div className="shell announcement-inner">
        <div className="announcement-items">
          <span><Truck/> Nationwide Delivery in Ghana</span>
          <span><Diamond/> Personalized Gifts &amp; Custom Orders</span>
          <span><ShieldCheck/> Quality Jewellery &amp; Accessories</span>
        </div>
        <Button asChild><Link href="/shop">Shop Now <ArrowRight size={13}/></Link></Button>
      </div>
    </div>
    <header className="site-header">
      <div className="shell header-inner">
        <button type="button" className="icon-button menu-trigger" aria-label="Open menu" onClick={() => setOverlay('menu')}><Menu/></button>
        <Brand/>
        <nav className="desktop-nav" aria-label="Main navigation">
          {shoppingLinks.map(link => <NavigationLink key={link.href} link={link} active={path === link.href || (link.href !== '/' && path.startsWith(link.href + '/'))}/>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-button header-search" aria-label="Search" onClick={() => setOverlay('search')}><Search/></button>
          <Link className="icon-button header-wish" href="/wishlist" aria-label="Wishlist"><Heart/></Link>
          <button type="button" className="icon-button cart-icon" aria-label={'Open cart, ' + count + ' items'} onClick={() => setOverlay('cart')}><ShoppingCart/><span className="cart-count">{count}</span></button>
        </div>
      </div>
    </header>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <Link aria-current={path === '/' ? 'page' : undefined} href="/"><House/>Home</Link>
      <Link aria-current={path.startsWith('/shop') || path.startsWith('/collections') ? 'page' : undefined} href="/shop"><ShoppingBag/>Shop</Link>
      <button type="button" onClick={() => setOverlay('search')}><Search/>Search</button>
      <Link aria-current={path === '/wishlist' ? 'page' : undefined} href="/wishlist"><Heart/>Wishlist</Link>
      <Link aria-current={path === '/cart' ? 'page' : undefined} href="/cart"><ShoppingCart/>Cart{count > 0 && <span className="cart-count">{count}</span>}</Link>
    </nav>
    {overlay === 'menu' && <Overlay drawer close={close} label="Menu">
      <div className="dialog-title"><h2>Menu</h2><CloseButton close={close}/></div>
      <nav aria-label="Browse the store" className="drawer-links">
        {shoppingLinks.map(link => <Link key={link.href} onClick={close} href={link.href}>{link.text}<ArrowRight size={16}/></Link>)}
        {categories.map(category => <Link key={category.slug} onClick={close} href={'/collections/' + category.slug}>{category.name}</Link>)}
      </nav>
    </Overlay>}
    {overlay === 'search' && <Overlay close={close} label="Search the store">
      <div className="dialog-title"><h2>Search the store</h2><CloseButton close={close}/></div>
      <SearchForm nav afterSubmit={close}/>
    </Overlay>}
    {overlay === 'cart' && <Overlay drawer close={close} label="Shopping cart">
      <div className="dialog-title"><h2>Shopping cart</h2><CloseButton close={close}/></div>
      {count ? <><CartRows cart={cart} close={close}/><CartSummary cart={cart} drawer close={close}/></>
        : <EmptyState icon={<ShoppingBag/>} title="Your cart is empty" text="Your favourite pieces are waiting." onClick={close}/>}
    </Overlay>}
  </>;
}

export function CloseButton({ close }: { close: () => void }) {
  return <button type="button" className="icon-button" aria-label="Close dialog" onClick={close}><X/></button>;
}

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{children && <p>{children}</p>}</div>;
}

export function Quantity({ value, update, label }: { value: number; update: (value: number) => void; label?: string }) {
  return <div className="quantity" role="group" aria-label={label ? 'Quantity for ' + label : 'Quantity'}>
    <button type="button" aria-label={'Decrease quantity' + (label ? ' for ' + label : '')} disabled={value <= 1} onClick={() => update(value - 1)}>−</button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label={'Increase quantity' + (label ? ' for ' + label : '')} disabled={value >= MAX_QUANTITY} onClick={() => update(value + 1)}>+</button>
  </div>;
}

export function WishButton({ product }: { product: Product }) {
  const saved = useStore(state => state.wishlist.includes(product.slug));
  const toggleWish = useStore(state => state.toggleWish);
  return <button type="button" className={'icon-button wish-button' + (saved ? ' saved' : '')} aria-pressed={saved}
    aria-label={(saved ? 'Remove ' : 'Save ') + product.name + (saved ? ' from wishlist' : ' to wishlist')}
    onClick={() => toggleWish(product.slug)}><Heart size={19}/></button>;
}

export function AddButton({ product, quantity, customization }: { product: Product; quantity: number; customization?: string }) {
  const add = useStore(state => state.add);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  return <Button type="button" className="add-button" disabled={product.availability === 'unavailable'}
    onClick={() => { add(product, quantity, customization); setAdded(true); }}>
    <ShoppingBag size={17}/><span aria-live="polite">{added ? 'Added to cart' : 'Add to Cart'}</span>
  </Button>;
}

export function Price({ product }: { product: Product }) {
  return <strong className="price">{money(product.price)}</strong>;
}

export function Availability({ product }: { product: Product }) {
  return <span className={'availability ' + product.availability}>{availabilityLabels[product.availability]}</span>;
}

export function EmptyState({ title, text, icon, onClick }: { title: string; text: string; icon?: ReactNode; onClick?: () => void }) {
  return <div className="empty-state">{icon}<h2>{title}</h2><p>{text}</p>
    <Button asChild><Link href="/shop" onClick={onClick}>Browse the shop <ArrowRight size={16}/></Link></Button>
  </div>;
}

export function WhatsAppButton({ children, message, source }: {
  children: ReactNode; message: string; source: 'contact' | 'custom' | 'floating';
}) {
  const url = whatsappLink(message);
  const fallback = source === 'custom' ? '/contact?topic=custom' : '/contact';
  return <Button asChild>{url
    ? <a href={url} onClick={() => trackWhatsAppClick(source)} target="_blank" rel="noopener noreferrer">{children}</a>
    : <Link href={fallback}>{children}</Link>}</Button>;
}

export function FloatingContact() {
  const path = usePathname();
  if (path === '/contact' || path === '/checkout' || path.startsWith('/product/')) return null;
  const url = whatsappLink('Hello HighFive Supply Store! I have a question.');
  return url ? <a className="floating-contact" href={url} aria-label="Chat on WhatsApp" target="_blank"
    rel="noopener noreferrer" onClick={() => trackWhatsAppClick('floating')}><MessageCircle/></a>
    : <Link className="floating-contact" aria-label="Contact HighFive" href="/contact"><MessageCircle/></Link>;
}

const footerInfo = [
  ['Delivery & Returns', '/policies/delivery'],
  ['Returns & Exchanges', '/policies/returns'],
  ['FAQs', '/faq'],
  ['Terms & Conditions', '/policies/terms'],
  ['Privacy Policy', '/policies/privacy'],
];

function Newsletter() {
  const [feedback, setFeedback] = useState('');
  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email')).trim();
    const url = whatsappLink('Hello HighFive Supply Store! I’d like to receive store updates at ' + email + '.');
    if (!url) {
      setFeedback('Email updates are currently unavailable.');
      return;
    }
    trackWhatsAppClick('newsletter');
    window.open(url, '_blank', 'noopener,noreferrer');
    setFeedback('Send the WhatsApp message to request updates.');
  }

  return <div className="newsletter">
    <h3>Stay Updated</h3>
    <p>Get the latest products and special offers.</p>
    <form onSubmit={subscribe}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" type="email" name="email" required maxLength={254} placeholder="Enter your email"/>
      <Button type="submit" aria-label="Request store updates"><ArrowRight size={17}/></Button>
    </form>
    <p role="status">{feedback}</p>
  </div>;
}

const socialIcons = { Instagram: Camera, Facebook, TikTok: Music2, YouTube: Youtube } as const;

export function Footer() {
  return <footer className="site-footer"><div className="shell footer-grid">
    <div className="footer-brand"><Brand footer/><p>Jewellery, personalized gifts and accessories for every special moment.</p>
      <div className="social-links">{socialLinks.flatMap(({ name, url }) => {
        if (!url) return [];
        const Icon = socialIcons[name as keyof typeof socialIcons];
        return <a key={name} href={url} aria-label={name} target="_blank" rel="noopener noreferrer"><Icon size={19}/></a>;
      })}</div>
    </div>
    <div><h3>Quick Links</h3>{shoppingLinks.map(link => <Link key={link.href} href={link.href}>{link.href === '/about' ? 'About Us' : link.text}</Link>)}</div>
    <div className="footer-categories"><h3>Shop by Category</h3>{categories.map(category => <Link key={category.slug} href={'/collections/' + category.slug}>{category.name}</Link>)}</div>
    <div><h3>Customer Care</h3>{footerInfo.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div>
    <Newsletter/>
  </div>
    <div className="shell footer-bottom"><span>© {new Date().getFullYear()} HighFive Supply Store.</span><span><Truck size={14}/>Nationwide delivery in Ghana</span></div>
  </footer>;
}

