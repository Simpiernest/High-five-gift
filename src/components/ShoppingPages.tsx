'use client';

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChevronLeft, ChevronRight, Diamond, Eye, Gift, Heart, MessageCircle, Search, Share2, Truck, ZoomIn } from 'lucide-react';
import { availabilityLabels, categories, getCategory, money, products, type Category, type Product } from '@/data/catalog';
import { useStore } from '@/context/Store';
import { AddButton, Availability, CloseButton, EmptyState, Heading, Photo, Price, Quantity, WishButton } from '@/components/StoreUI';
import { Overlay } from '@/components/MotionUI';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, InteriorHero, ServiceStrip } from '@/components/Interior';
import { PortraitPicker } from '@/components/PortraitPicker';

export const productHref = (slug: string) => '/product/' + slug;

export function ProductCard({ product, featured }: { product: Product; featured?: boolean }) {
  const [quantity, setQuantity] = useState(1);
  const [quickView, setQuickView] = useState(false);
  const [first] = product.images;

  return <article className={'product-card' + (featured ? ' featured-card' : '')}>
    <div className="card-media">
      <Link href={productHref(product.slug)} className="product-image-link" aria-label={'View ' + product.name}>
        <Photo src={first.src} alt={first.alt} eager/>
      </Link>
      {product.label && <span className="card-tag">{product.label}</span>}
      <WishButton product={product}/>
      {!featured && <button type="button" className="quick-view-trigger" onClick={() => setQuickView(true)}><Eye size={17}/>Quick view</button>}
    </div>
    <div className="card-content">
      <h3><Link href={productHref(product.slug)}>{product.name}</Link></h3>
      {featured && <p>{product.description}</p>}
      <Price product={product}/>
      {!featured && <Availability product={product}/>}
      {featured && <Quantity value={quantity} update={setQuantity} label={product.name}/>}
      <AddButton product={product} quantity={quantity}/>
    </div>
    {quickView && <Overlay label={product.name + ' quick view'} close={() => setQuickView(false)}>
      <div className="dialog-title"><h2>Quick view</h2><CloseButton close={() => setQuickView(false)}/></div>
      <div className="quick-view-grid"><Photo src={first.src} alt={first.alt}/><ProductActions product={product} quick afterNavigate={() => setQuickView(false)}/></div>
    </Overlay>}
  </article>;
}

export function ProductGrid({ items }: { items: readonly Product[] }) {
  return <div className="product-grid">{items.map(product => <ProductCard key={product.slug} product={product}/>)}</div>;
}

const PRODUCTS_PER_PAGE = 12;
const priceLimit = Math.max(500, Math.ceil(Math.max(0, ...products.map(product => product.price / 100)) / 50) * 50);
const availabilityOptions = Object.entries(availabilityLabels) as [Product['availability'], string][];

const sorters: Record<string, (a: Product, b: Product) => number> = {
  ascending: (a, b) => a.price - b.price,
  descending: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
  newest: (a, b) => (b.addedOn ?? '').localeCompare(a.addedOn ?? ''),
};

function toggle<Value>(values: Value[], value: Value) {
  return values.includes(value) ? values.filter(item => item !== value) : [...values, value];
}

export function ShopPage({ category, query = '', search = false }: { category?: string; query?: string; search?: boolean }) {
  const [selected, setSelected] = useState<Category[]>([]);
  const [availability, setAvailability] = useState<Product['availability'][]>([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('featured');
  const [keyword, setKeyword] = useState(query);
  const [page, setPage] = useState(1);
  const resultsStatus = useRef<HTMLParagraphElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const collection = category ? getCategory(category) : undefined;
  const terms = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const collectionItems = collection ? products.filter(product => product.categories.includes(collection.slug)) : products;
  const matches = collectionItems.filter(product => {
    const searchable = [product.name, product.sku, product.description, ...product.categories.map(slug => getCategory(slug)?.name)].join(' ').toLowerCase();
    return (!selected.length || product.categories.some(slug => selected.includes(slug))) &&
      (!availability.length || availability.includes(product.availability)) &&
      (!from || product.price >= Math.round(Number(from) * 100)) &&
      (!to || product.price <= Math.round(Number(to) * 100)) &&
      terms.every(term => searchable.includes(term));
  });

  if (sorters[sort]) matches.sort(sorters[sort]);
  const pageCount = Math.ceil(matches.length / PRODUCTS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const offset = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const visible = matches.slice(offset, offset + PRODUCTS_PER_PAGE);

  const resultsLabel = matches.length > 1
    ? `Showing ${offset + 1}–${offset + visible.length} of ${matches.length} products`
    : matches.length === 1 ? '1 product' : '0 products';
  const resultCount = <p className="catalog-count" role="status" tabIndex={-1} ref={resultsStatus}>{resultsLabel}</p>;

  function showPage(nextPage: number) {
    if (nextPage === currentPage) return;
    setPage(nextPage);
    requestAnimationFrame(() => {
      resultsStatus.current?.scrollIntoView({ block: "start" });
      resultsStatus.current?.focus({ preventScroll: true });
    });
  }

  function reset() {
    setSelected([]);
    setAvailability([]);
    setFrom('');
    setTo('');
    setKeyword(query);
    setSort('featured');
    setPage(1);
  }

  const sortControl = <label className="catalog-sort">Sort by
    <select aria-label="Sort products" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }}>
      <option value="featured">Featured</option><option value="ascending">Price: low to high</option>
      <option value="descending">Price: high to low</option><option value="newest">Newest</option><option value="name">Name</option>
    </select>
  </label>;

  return <div className="interior-page catalogue-page">
    <InteriorHero
      title={collection ? <>{collection.name} <em>Collection</em></> : search ? 'Search' : <>Shop Our <em>Collection</em></>}
      description={collection ? 'Discover pieces for every style and occasion.' : search ? 'Find jewellery and personalized gifts.' : 'Discover elegant jewellery, personalized gifts and accessories.'}
      crumbs={collection ? [{ label: 'Collections', href: '/collections' }, { label: collection.name }] : [{ label: search ? 'Search' : 'Shop' }]}
      image={collection ? '/images/collection-chain.webp' : '/images/shop-chain.webp'} variant="jewellery"/>
    <div className="shell interior-body">
      <div className={'catalog-layout' + (collection ? ' collection-layout' : '')}>
        {!collection && <aside className={'catalog-filters' + (filtersOpen ? ' mobile-open' : '')} aria-label="Filter products">
          <div className="filter-title"><h2>Filter Products</h2><button type="button" className="text-button reset-filters" onClick={reset}>Reset</button>
            <button type="button" className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filter-fields" onClick={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Hide' : 'Show'}</button>
          </div>
          <div className="filter-fields" id="catalog-filter-fields">
            <fieldset>
              <legend>Category</legend>
              {categories.map(item => <label className="check-filter" key={item.slug}>
                <input type="checkbox" checked={selected.includes(item.slug)} onChange={() => { setSelected(previous => toggle(previous, item.slug)); setPage(1); }}/>
                <span>{item.name}</span><small>{products.filter(product => product.categories.some(slug => slug === item.slug)).length}</small>
              </label>)}
            </fieldset>
            <fieldset>
              <legend>Price Range</legend>
              <input className="price-slider" type="range" min={0} max={priceLimit} value={to ? Math.min(priceLimit, Number(to)) : priceLimit} aria-label="Maximum price slider"
                onChange={event => { setTo(event.target.value); setPage(1); }}/>
              <div className="price-filter">
                <label>Min (GH₵)<input type="number" min="0" step="0.01" value={from} onChange={event => { setFrom(event.target.value); setPage(1); }}/></label>
                <label>Max (GH₵)<input type="number" min="0" step="0.01" value={to} placeholder={String(priceLimit)} onChange={event => { setTo(event.target.value); setPage(1); }}/></label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Availability</legend>
              {availabilityOptions.map(([value, label]) => <label className="check-filter" key={value}>
                <input type="checkbox" checked={availability.includes(value)} onChange={() => { setAvailability(previous => toggle(previous, value)); setPage(1); }}/>
                <span>{label}</span><small>{products.filter(product => product.availability === value).length}</small>
              </label>)}
            </fieldset>
          </div>
        </aside>}
        <section aria-label="Products" className="catalog-results">
          <div className="catalog-toolbar">
            {collection ? resultCount :
              <div className="catalog-search"><Search size={17}/><input type="search" aria-label="Search products" placeholder="Search products…" maxLength={120}
                value={keyword} onChange={event => { setKeyword(event.target.value); setPage(1); }}/></div>}
            {sortControl}
          </div>
          {!collection && resultCount}
          {visible.length ? <ProductGrid items={visible}/> : <div className="empty-state">
            <h2>{collection && !collectionItems.length ? 'This collection is coming soon' : 'No products found'}</h2>
            <p>Try a different search or browse all jewellery and gifts.</p>
            {collection ? <Button asChild><Link href="/shop">Browse all products <ArrowRight size={16}/></Link></Button> : <Button type="button" onClick={reset}>Clear all filters</Button>}
          </div>}
          {pageCount > 1 && <nav className="catalog-pagination" aria-label="Catalogue pages">
            <button type="button" disabled={currentPage === 1} onClick={() => showPage(currentPage - 1)}>
              <ChevronLeft size={17} aria-hidden="true"/> Previous
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => <button type="button"
              key={number} aria-label={"Page " + number} aria-current={number === currentPage ? "page" : undefined}
              onClick={() => showPage(number)}>{number}</button>)}
            <button type="button" disabled={currentPage === pageCount} onClick={() => showPage(currentPage + 1)}>
              Next <ChevronRight size={17} aria-hidden="true"/>
            </button>
          </nav>}
        </section>
      </div>
      <ServiceStrip/>
    </div>
  </div>;
}
function ProductActions({ product, quick, afterNavigate }: { product: Product; quick?: boolean; afterNavigate?: () => void }) {
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState('');
  const router = useRouter();
  const unavailable = product.availability === 'unavailable';

  function buy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const directOrder = { slug: product.slug, customization: customization.trim() };
    useStore.getState().setDirectOrder(directOrder);
    try {
      sessionStorage.setItem('highfive-direct-order', JSON.stringify(directOrder));
    } catch {
      // The in-memory order still works when session storage is unavailable.
    }
    afterNavigate?.();
    router.push('/checkout?item=' + encodeURIComponent(product.slug) + '&quantity=' + quantity);
  }

  return <form className="product-actions" onSubmit={buy}>
    <div className="product-heading"><div>
      {quick ? <h3><Link href={productHref(product.slug)} onClick={afterNavigate}>{product.name}</Link></h3> : <h1>{product.name}</h1>}
      <p className="product-sku">{product.sku}</p>
    </div><WishButton product={product}/></div>
    <Price product={product}/>
    <Availability product={product}/>
    <p>{product.description}</p>
    {product.material && <p><strong>Material</strong> {product.material}</p>}
    {product.portrait && !quick && <PortraitPicker slug={product.slug}/>}
    {product.personalized && <label className="field product-customization">
      Customization instructions <span className="optional">(optional)</span>
      <textarea rows={2} maxLength={400} value={customization} onChange={event => setCustomization(event.target.value)} placeholder={product.portrait ? "Add instructions for your portrait" : "Enter a name, initials or engraving instructions"}/>
      {product.portrait && quick && <small>Send your portrait in the WhatsApp chat.</small>}
    </label>}
    <div className="product-quantity"><strong>Quantity</strong><Quantity value={quantity} update={setQuantity}/></div>
    <div className="product-buy">
      <AddButton product={product} quantity={quantity} customization={customization}/>
      <Button type="submit" variant="outline" disabled={unavailable}><MessageCircle size={18}/>Order on WhatsApp</Button>
    </div>
    {quick && <Link href={productHref(product.slug)} onClick={afterNavigate}>View product details <ArrowRight size={15}/></Link>}
  </form>;
}

const productTabs = ['Description', 'Specifications', 'Reviews'] as const;
type ProductTab = typeof productTabs[number];

function ProductInfo({ product }: { product: Product }) {
  const [tab, setTab] = useState<ProductTab>('Description');
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = productTabs.length - 1;
    const next = { ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setTab(productTabs[next]);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  }

  return <section className="product-info" aria-label="Product information">
    <div className="product-tabs" role="tablist" aria-label="Product information">
      {productTabs.map((label, index) => <button type="button" role="tab" key={label} aria-selected={tab === label}
        id={'product-tab-' + index} aria-controls="product-tab-panel" tabIndex={tab === label ? 0 : -1} onClick={() => setTab(label)}
        onKeyDown={event => navigate(event, index)}>{label}</button>)}
    </div>
    <div className="product-tab-panel" id="product-tab-panel" role="tabpanel" aria-labelledby={'product-tab-' + productTabs.indexOf(tab)} tabIndex={0}>
      {tab === 'Description' && <p>{product.description} {product.portrait && 'Choose a favourite portrait to make it a gift for someone special.'}</p>}
      {tab === 'Specifications' && <dl>
        <div><dt>Product code</dt><dd>{product.sku}</dd></div>
        <div><dt>Collection</dt><dd>{product.categories.map(category => getCategory(category)?.name).join(', ')}</dd></div>
        {product.material && <div><dt>Material</dt><dd>{product.material}</dd></div>}
        <div><dt>Customization</dt><dd>{product.portrait ? 'Your choice of portrait' : product.personalized ? 'Name or engraving instructions' : 'Contact the store for custom requests'}</dd></div>
      </dl>}
      {tab === 'Reviews' && <p>There are no customer reviews for this product yet.</p>}
    </div>
  </section>;
}

export function ProductPage({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [shared, setShared] = useState('');
  const start = useRef<number>(null);
  const current = product.images[index];
  const currentImage = current.detailSrc ?? current.src;

  function advance(direction: number) {
    setIndex(value => (value + direction + product.images.length) % product.images.length);
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, text: money(product.price), url });
      else {
        await navigator.clipboard.writeText(url);
        setShared('Product link copied.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShared('Copy the product link from your address bar.');
    }
  }

  const related = products.filter(item => item.slug !== product.slug && item.categories.some(category => product.categories.includes(category)));
  return <div className="interior-page product-page">
    <div className="shell interior-body">
      <Breadcrumbs items={[{ label: 'Shop', href: '/shop' }, { label: product.name }]}/>
      <div className="product-detail">
        <div className="product-side">
          <div className="product-gallery">
            {product.images.length > 1 && <div className="gallery-controls" aria-label="Choose a product photo">
              {product.images.map((image, number) => <button type="button" key={image.src} className="thumbnail" aria-label={'View product photo ' + (number + 1)}
                aria-pressed={index === number} onClick={() => setIndex(number)}><Photo src={image.src} alt=""/></button>)}
            </div>}
            <div className={'gallery-frame' + (current.detailSrc ? ' portrait-frame' : '')} onTouchStart={event => { start.current = event.touches[0].clientX; }}
              onTouchEnd={event => {
                if (start.current === null) return;
                const distance = event.changedTouches[0].clientX - start.current;
                if (Math.abs(distance) > 40) advance(distance > 0 ? -1 : 1);
                start.current = null;
              }}>
              <Photo src={currentImage} alt={current.alt} eager/>
              {product.images.length > 1 && <div className="gallery-arrows">
                <button type="button" className="icon-button" aria-label="Previous product photo" onClick={() => advance(-1)}><ChevronLeft/></button>
                <button type="button" className="icon-button" aria-label="Next product photo" onClick={() => advance(1)}><ChevronRight/></button>
              </div>}
              <button type="button" className="icon-button gallery-zoom" aria-label="Enlarge product photo" onClick={() => setZoom(true)}><ZoomIn/></button>
            </div>
          </div>
          <div className="product-perks">
            <span><Diamond/><strong>Premium Quality</strong></span>
            <span><Gift/><strong>{product.personalized ? 'Custom Made' : 'Gifting'}</strong></span>
            <Link href="/policies/delivery"><Truck/><strong>Nationwide Delivery</strong></Link>
          </div>
        </div>
        <div><ProductActions product={product}/>
          <div className="product-notes">
            <button type="button" className="text-button share-button" onClick={share}><Share2 size={16}/>Share product</button>
            <span role="status">{shared}</span>
          </div>
        </div>
      </div>
      <ProductInfo product={product}/>
      {related.length > 0 && <section className="related-products"><Heading title="You May Also Like"/><ProductGrid items={related}/></section>}
    </div>
    {zoom && <Overlay close={() => setZoom(false)} label="Enlarged product photo">
      <div className="dialog-title"><h2>Product photo</h2><CloseButton close={() => setZoom(false)}/></div>
      <Photo className="zoom-photo" src={currentImage} alt={current.alt} eager/>
    </Overlay>}
  </div>;
}
export function WishlistPage() {
  const wishlist = useStore(state => state.wishlist);
  const ready = useStore(state => state.hydrated);
  const items = products.filter(product => wishlist.includes(product.slug));
  return <div className="shell inner-page">
    <div className="page-heading"><p className="breadcrumb"><Link href="/">Home</Link> / Wishlist</p><h1>Your Wishlist</h1></div>
    {!ready ? <div className="skeleton" aria-label="Loading wishlist"/> : items.length ? <ProductGrid items={items}/> : <EmptyState icon={<Heart/>} title="Your wishlist is empty" text="Tap the heart on a product to save it here."/>}
  </div>;
}



