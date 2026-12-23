'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Clipboard, MessageCircle, ShoppingBag, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getProduct, money } from '@/data/catalog';
import { cartItems, cartKey, MAX_QUANTITY, subtotal, useStore, type CartLine } from '@/context/Store';
import { checkoutSchema, localDate, orderMessage, trackWhatsAppClick, whatsappLink, type CheckoutDetails } from '@/lib/whatsapp';
import { EmptyState, Photo, Quantity } from '@/components/StoreUI';
import { InteriorHero, ServiceStrip } from '@/components/Interior';
import { Button } from '@/components/ui/button';

export function CartRows({ cart, close }: { cart: CartLine[]; close?: () => void }) {
  const setQuantity = useStore(state => state.setQuantity);
  const remove = useStore(state => state.remove);
  return <ul className="cart-lines">
    {cartItems(cart).map(line => <li className="cart-line" key={cartKey(line)}>
      <Link href={'/product/' + line.slug} onClick={close}><Photo src={line.product.images[0].src} alt={line.product.images[0].alt}/></Link>
      <div className="line-details">
        <h3><Link href={'/product/' + line.slug} onClick={close}>{line.product.name}</Link></h3>
        <p>{money(line.product.price)} each</p>
        {line.customization && <p className="line-customization">{line.customization}</p>}
        <Quantity value={line.quantity} update={value => setQuantity(line, value)} label={line.product.name}/>
      </div>
      <div className="line-end"><strong>{money(line.product.price * line.quantity)}</strong>
        <button type="button" className="icon-button" aria-label={'Remove ' + line.product.name} onClick={() => remove(line)}><Trash2 size={17}/></button>
      </div>
    </li>)}
  </ul>;
}

function CartTable({ cart }: { cart: CartLine[] }) {
  const setQuantity = useStore(state => state.setQuantity);
  const remove = useStore(state => state.remove);
  return <div className="cart-table-frame"><table className="cart-table" aria-label="Items in your cart">
    <thead><tr><th scope="col">Product</th><th scope="col">Price</th><th scope="col">Qty</th><th scope="col">Subtotal</th><th scope="col"><span className="sr-only">Remove</span></th></tr></thead>
    <tbody>{cartItems(cart).map(line => <tr key={cartKey(line)}>
      <th scope="row"><Link className="cart-product" href={'/product/' + line.slug}>
        <Photo src={line.product.images[0].src} alt=""/>
        <span>{line.product.name}
          {line.customization ? <small>Customization: {line.customization}</small> : line.product.personalized ? <small>Personalized item</small> : null}
        </span>
      </Link></th>
      <td className="cart-unit-price">{money(line.product.price)}</td>
      <td className="cart-table-quantity"><Quantity value={line.quantity} update={value => setQuantity(line, value)} label={line.product.name}/></td>
      <td className="cart-line-total"><strong>{money(line.product.price * line.quantity)}</strong></td>
      <td className="cart-remove"><button type="button" className="icon-button" aria-label={'Remove ' + line.product.name} onClick={() => remove(line)}><Trash2 size={17}/></button></td>
    </tr>)}</tbody>
  </table></div>;
}

export function CartSummary({ cart, drawer, close, checkout }: { cart: CartLine[]; drawer?: boolean; close?: () => void; checkout?: boolean }) {
  const total = money(subtotal(cart));
  return <section className={'order-summary' + (drawer ? ' drawer-summary' : ' summary-box')} aria-label="Order summary">
    {!drawer && <h2>Order Summary</h2>}
    {checkout && <ul className="summary-items">{cartItems(cart).map(line => <li key={cartKey(line)}>
      <Photo src={line.product.images[0].src} alt=""/>
      <span>{line.product.name}{line.customization && <small>{line.customization}</small>}</span>
      <span aria-label={'Quantity ' + line.quantity}>×{line.quantity}</span>
      <strong>{money(line.product.price * line.quantity)}</strong>
    </li>)}</ul>}
    <div className="subtotal"><span>Subtotal</span><strong>{total}</strong></div>
    {!drawer && <>
      <div className="summary-delivery"><span>Delivery</span><span>To be confirmed</span></div>
      <div className="summary-total"><span>Total <small>before delivery</small></span><strong>{total}</strong></div>
    </>}
    {drawer && <p>Delivery charges will be confirmed by the store.</p>}
    {!checkout && <div className="summary-actions">
      <Button asChild><Link href="/checkout" onClick={close}><MessageCircle size={17}/>{drawer ? 'Proceed to Checkout' : 'Proceed to WhatsApp Order'} <ArrowRight size={17}/></Link></Button>
      {drawer && <Button asChild variant="outline"><Link href="/cart" onClick={close}>View Cart</Link></Button>}
    </div>}
  </section>;
}

export function CartPage() {
  const cart = useStore(state => state.cart);
  const ready = useStore(state => state.hydrated);
  return <div className="interior-page cart-page">
    <InteriorHero title="Your Cart" description="Review your items and proceed to place your order." crumbs={[{ label: 'Cart' }]}/>
    <div className="shell interior-body">
      {!ready ? <div className="skeleton" aria-label="Loading cart"/> : cartItems(cart).length ? <>
        <CartTable cart={cart}/>
        <div className="cart-summary-row">
          <Link className="return-link" href="/shop"><ArrowLeft size={17}/>Continue Shopping</Link>
          <CartSummary cart={cart}/>
        </div>
      </> : <EmptyState icon={<ShoppingBag/>} title="Your cart is empty" text="Browse the collections to find a piece you love."/>}
      <ServiceStrip cart/>
    </div>
  </div>;
}

const defaults: CheckoutDetails = { name: '', phone: '', area: '', method: 'Delivery', date: '', customization: '', notes: '' };

export function CheckoutPage({ item, quantity }: { item?: string; quantity?: string }) {
  const savedCart = useStore(state => state.cart);
  const ready = useStore(state => state.hydrated);
  const directOrder = useStore(state => state.directOrder);
  const draft = useStore(state => state.orderDraft);
  const setDraft = useStore(state => state.setOrderDraft);
  const portraits = useStore(state => state.portraits);
  const [directNote, setDirectNote] = useState('');
  const router = useRouter();
  const product = item ? getProduct(item) : undefined;
  const parsedQuantity = Number(quantity);
  const amount = Number.isInteger(parsedQuantity) ? Math.min(MAX_QUANTITY, Math.max(1, parsedQuantity)) : 1;
  const checkoutPath = item ? '/checkout?item=' + encodeURIComponent(item) + '&quantity=' + amount : '/checkout';
  const { register, watch, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema), defaultValues: draft?.checkoutPath === checkoutPath ? draft.details : defaults,
  });
  const details = watch();

  useEffect(() => {
    if (!item) return;
    try {
      const direct = JSON.parse(sessionStorage.getItem('highfive-direct-order') ?? 'null');
      if (direct?.slug === item && typeof direct.customization === 'string') setDirectNote(direct.customization.slice(0, 400));
    } catch {
      setDirectNote('');
    }
  }, [item]);

  const cart = item ? (product ? [{ slug: product.slug, quantity: amount, customization: product.personalized ? (directOrder?.slug === item ? directOrder.customization : directNote) : '' }] : []) : savedCart;
  const items = cartItems(cart);
  const requiresPortrait = items.some(line => line.product.portrait);
  const portraitNames = [...new Set(items.flatMap(line => {
    const photo = portraits[line.slug];
    return line.product.portrait && photo ? [photo.name] : [];
  }))];

  function prepareOrder(values: CheckoutDetails) {
    setDraft({ message: orderMessage(cart, values), details: values, checkoutPath, requiresPortrait, portraitNames });
    router.push('/confirmation');
  }

  return <div className="interior-page checkout-page">
    <InteriorHero title="Complete Your Order" description="Fill in your details and send your order to us on WhatsApp."
      crumbs={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]}/>
    <div className="shell interior-body">
      {!ready ? <div className="skeleton" aria-label="Loading checkout"/> : !items.length ?
        <EmptyState icon={<ShoppingBag/>} title={item ? 'This item is unavailable' : 'Your cart is empty'} text="Choose a product to start your order."/> :
        <form className="checkout-sheet" noValidate onSubmit={handleSubmit(prepareOrder)}>
          <div className="order-layout checkout-layout">
            <div className="form-panel checkout-form">
              <h2>Your Details</h2>
              <label className="field">Full Name <span className="required-mark" aria-hidden="true">*</span><input required autoComplete="name" maxLength={100} placeholder="Enter your full name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'order-name-error' : undefined} {...register('name')}/>
                {errors.name && <span className="field-error" id="order-name-error">{errors.name.message}</span>}
              </label>
              <label className="field">Phone Number <span className="required-mark" aria-hidden="true">*</span><input required type="tel" autoComplete="tel" maxLength={30} placeholder="e.g. 024 123 4567" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'order-phone-error' : undefined} {...register('phone')}/>
                {errors.phone && <span className="field-error" id="order-phone-error">{errors.phone.message}</span>}
              </label>
              <label className="field">Delivery or Pickup<select {...register('method')}><option>Delivery</option><option>Pickup</option></select></label>
              {details.method === 'Delivery' && <label className="field">Delivery Area <span className="required-mark" aria-hidden="true">*</span><input required maxLength={160} autoComplete="address-level2" placeholder="Town or neighbourhood" aria-invalid={!!errors.area} aria-describedby={errors.area ? 'order-area-error' : undefined} {...register('area')}/>
                {errors.area && <span className="field-error" id="order-area-error">{errors.area.message}</span>}
              </label>}
              <label className="field">Preferred Delivery Date <span className="optional">(optional)</span>
                <input type="date" min={localDate()} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'order-date-error' : undefined} {...register('date')}/>
                {errors.date && <span className="field-error" id="order-date-error">{errors.date.message}</span>}
              </label>
              <label className="field">Customization Instructions <span className="optional">(optional)</span>
                <textarea rows={3} maxLength={400} placeholder="Add any special requests…" {...register('customization')}/>
                {requiresPortrait && <small>{portraitNames.length ? 'Selected photo: ' + portraitNames.join(', ') + '. Attach your photo in the WhatsApp chat.' : 'You can send your photo in the WhatsApp chat.'}</small>}
              </label>
              <label className="field">Additional Notes <span className="optional">(optional)</span>
                <textarea rows={2} maxLength={400} {...register('notes')}/>
              </label>
            </div>
            <div className="checkout-side">
              <CartSummary cart={cart} checkout/>
              <details className="preview-panel checkout-preview">
                <summary>WhatsApp Order Preview</summary>
                <label className="sr-only" htmlFor="whatsapp-preview">Order message</label>
                <textarea id="whatsapp-preview" readOnly value={orderMessage(cart, details)} rows={11}/>
              </details>
            </div>
          </div>
          <div className="checkout-actions">
            <Button type="submit"><MessageCircle size={19}/>Review WhatsApp Order <ArrowRight size={17}/></Button>
          </div>
        </form>}
    </div>
  </div>;
}

export function ConfirmationPage() {
  const draft = useStore(state => state.orderDraft);
  const [feedback, setFeedback] = useState('');
  const preview = useRef<HTMLTextAreaElement>(null);
  const link = draft && whatsappLink(draft.message);

  async function copy() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.message);
      setFeedback('Order message copied.');
    } catch {
      preview.current?.closest('details')?.setAttribute('open', '');
      preview.current?.focus();
      preview.current?.select();
      setFeedback('The order message is selected and ready to copy.');
    }
  }

  return <div className="confirmation-page">
    <div className="confirmation-inner shell">
      {draft ? <>
        <span className="order-check" aria-hidden="true"><Check/></span>
        <h1>Your Order is Ready!</h1>
        <p>We’ve prepared your order message. Send it to HighFive Supply Store on WhatsApp to confirm availability and delivery.</p>
        {draft.requiresPortrait && <p className="confirmation-photo">{draft.portraitNames.length ? 'Selected photo: ' + draft.portraitNames.join(', ') + '. Attach your photo in the WhatsApp chat.' : 'Attach your portrait in the WhatsApp chat.'}</p>}
        <div className="confirmation-actions">
          {link ? <Button asChild><a href={link} target="_blank" rel="noopener noreferrer" onClick={() => { trackWhatsAppClick('order'); setFeedback('Send the message in WhatsApp to place your order.'); }}><MessageCircle size={19}/>Send Order on WhatsApp <ArrowRight size={16}/></a></Button> :
            <Button type="button" onClick={copy}><Clipboard size={18}/>Copy WhatsApp Order</Button>}
          {link ? <Button type="button" variant="outline" onClick={copy}><Clipboard size={17}/>Copy Order</Button> :
            <p className="form-note">The store’s WhatsApp number is awaiting confirmation.</p>}
        </div>
        <p className="form-feedback" role="status">{feedback}</p>
        <details className="preview-panel confirmation-preview">
          <summary>View Order Message</summary>
          <label className="sr-only" htmlFor="ready-order-message">WhatsApp order message</label>
          <textarea id="ready-order-message" ref={preview} value={draft.message} readOnly rows={10}/>
        </details>
        <div className="confirmation-links">
          <Link className="return-link" href="/shop"><ArrowLeft size={16}/>Back to Shop</Link>
          <Link className="return-link" href={draft.checkoutPath}>Edit Order Details</Link>
        </div>
      </> : <>
        <h1>Your Order</h1><p>Complete checkout to prepare your order message.</p>
        <Button asChild><Link href="/checkout">Go to Checkout <ArrowRight size={16}/></Link></Button>
      </>}
    </div>
  </div>;
}
