'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Diamond, Gift, MapPin, MessageCircle, Phone, Target, Users } from 'lucide-react';
import { business, socialLinks, whatsappNumber } from '@/data/branding';
import { faqs } from '@/data/content';
import { trackWhatsAppClick, whatsappLink } from '@/lib/whatsapp';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, InteriorHero } from '@/components/Interior';
import { Photo } from '@/components/StoreUI';

const values = [
  { Icon: Diamond, title: 'Quality Craftsmanship', body: 'Jewellery chosen with care.' },
  { Icon: Gift, title: 'Personalized Gifts', body: 'Make a gift your own.' },
  { Icon: Users, title: 'Customer Trust', body: 'Help when you need it.' },
];

export function AboutPage() {
  return <div className="interior-page about-page">
    <InteriorHero title="About HighFive" description="Your store for jewellery and personalized gifts." crumbs={[{ label: 'About' }]}
      image="/images/gift-box.webp" variant="gift"/>
    <div className="shell interior-body">
      <section className="about-story">
        <Photo src="/images/photo-pendant.webp" alt="A gold-coloured pendant featuring a sample portrait"/>
        <div><h2>Our Story</h2>
          <p>HighFive Supply Store brings together jewellery, accessories and personalized gifts for the moments you want to remember.</p>
          <p>Choose a piece for yourself or make a gift personal with a favourite photo. We arrange orders over WhatsApp and offer delivery across Ghana.</p>
        </div>
      </section>
      <ul className="about-principles" aria-label="What matters to HighFive">
        {values.map(({ Icon, title, body }) => <li key={title}><Icon/><h3>{title}</h3><p>{body}</p></li>)}
      </ul>
      <section className="about-mission"><Target aria-hidden="true"/>
        <div><h2>Our Mission</h2><p>To help you celebrate special moments with jewellery and gifts that feel personal.</p></div>
        <Link className="return-link" href="/collections">Explore Collections <ArrowRight size={17}/></Link>
      </section>
    </div>
  </div>;
}

export function FAQPage() {
  return <div className="interior-page faq-page">
    <div className="shell faq-layout">
      <div className="faq-copy">
        <Breadcrumbs items={[{ label: 'FAQs' }]}/>
        <h1>Frequently Asked Questions</h1>
        <p>Find answers about placing an order, customizing products and arranging delivery.</p>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => <details key={question} open={index === 0 || undefined} name="highfive-faq">
            <summary>{question}</summary><p>{answer}</p>
          </details>)}
        </div>
        <p className="content-footer">Have another question? <Link href="/contact">Contact HighFive</Link></p>
      </div>
      <div className="faq-art" aria-hidden="true"><Photo src="/images/faq-pendant.webp" alt="" eager/></div>
    </div>
  </div>;
}

export function ContactPage({ custom }: { custom?: boolean }) {
  const [feedback, setFeedback] = useState('');
  const [draft, setDraft] = useState('');
  const preview = useRef<HTMLTextAreaElement>(null);
  const hello = whatsappLink('Hello HighFive Supply Store! I have a question.');
  const showDraft = !!draft && !hello;
  const map = business.location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(business.location) : undefined;
  const phone = business.phone?.replace(/[^+\d]/g, '');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    const email = String(form.get('email')).trim();
    const text = String(form.get('message')).trim();
    if (!name || !text) {
      setFeedback('Enter your name and message.');
      return;
    }
    const message = ['Hello HighFive Supply Store!', 'Name: ' + name, email && 'Email: ' + email, custom && 'Topic: Custom gift', text].filter(Boolean).join('\n\n');
    const url = whatsappLink(message);
    setDraft(message);
    setFeedback('');
    if (!url) return;
    trackWhatsAppClick(custom ? 'custom' : 'contact');
    window.open(url, '_blank', 'noopener,noreferrer');
    setFeedback('Send the prepared message in WhatsApp.');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setFeedback('Message copied.');
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setFeedback('The message is selected and ready to copy.');
    }
  }

  return <div className="interior-page contact-page">
    <InteriorHero title={custom ? 'Create Your Custom Order' : 'Get in Touch'} description={custom ? 'Tell us what you’d like to personalize.' : 'Have a question, custom order or need assistance? We’re here to help.'} crumbs={[{ label: 'Contact' }]}/>
    <div className="shell interior-body">
      <div className="contact-layout">
        <aside className="contact-directory" aria-label="Contact details">
          <div><MessageCircle/><section><h2>Chat on WhatsApp</h2>{hello ?
            <a href={hello} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick('contact')}>+{whatsappNumber}</a> :
            <p>Prepare your message using the form.</p>}</section>
          </div>
          {phone && <div><Phone/><section><h2>Call Us</h2><a href={'tel:' + phone}>{business.phone}</a></section></div>}
          <div><MapPin/><section><h2>{business.location ? 'Our Location' : 'Delivery Area'}</h2><p>{business.location || 'Nationwide delivery in Ghana'}</p></section></div>
          {business.hours && <div><Clock/><section><h2>Business Hours</h2><p>{business.hours}</p></section></div>}
          {socialLinks.filter(link => link.url).length > 0 && <div><Users/><section><h2>Follow HighFive</h2><p>{socialLinks.flatMap(link => link.url ? [
            <a className="contact-social-link" key={link.name} href={link.url} target="_blank" rel="noopener noreferrer">{link.name}</a>,
          ] : [])}</p></section></div>}
        </aside>
        <form onSubmit={submit} className="form-panel checkout-form contact-form">
          <h2>Send Us a Message</h2>
          <label className="field">Full Name<input name="name" required maxLength={100} autoComplete="name" placeholder="Enter your full name"/></label>
          <label className="field">Email <span className="optional">(optional)</span><input name="email" type="email" maxLength={254} autoComplete="email" placeholder="Enter your email"/></label>
          <label className="field">Message<textarea name="message" required maxLength={800} rows={5} placeholder="How can we help you?"/></label>
          <Button type="submit">{hello ? 'Continue to WhatsApp' : 'Prepare Message'} <ArrowRight size={17}/></Button>
          {showDraft && <div className="contact-draft">
            <p>The store’s WhatsApp number is awaiting confirmation. You can copy your prepared message.</p>
            <label className="field">Message preview<textarea ref={preview} readOnly rows={5} value={draft}/></label>
            <Button type="button" variant="outline" onClick={copy}>Copy Message</Button>
          </div>}
          <p className="form-feedback" role="status">{feedback}</p>
        </form>
      </div>
      {map && <a className="contact-directions" href={map} target="_blank" rel="noopener noreferrer">
        <MapPin size={22}/><span><strong>HighFive Supply Store</strong><small>{business.location}</small></span><ArrowRight size={18}/>
      </a>}
    </div>
  </div>;
}

