'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';
import { useStore } from '@/context/Store';

export function PortraitPicker({ slug }: { slug: string }) {
  const file = useStore(state => state.portraits[slug]);
  const setFile = useStore(state => state.setPortrait);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    const source = file ? URL.createObjectURL(file) : '';
    setUrl(source);
    return () => { if (source) URL.revokeObjectURL(source); };
  }, [file]);

  function change(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;
    if (!['image/jpeg', 'image/png'].includes(selected.type)) {
      setError('Choose a JPG or PNG photo.');
      return;
    }
    if (selected.size === 0 || selected.size > 5 * 1024 * 1024) {
      setError('Choose a photo under 5 MB.');
      return;
    }
    setError('');
    setFile(slug, selected);
  }

  return <div className="portrait-picker">
    <p className="portrait-title">Customization <span className="optional">(optional)</span></p>
    <input hidden type="file" ref={input} accept="image/jpeg,image/png" onChange={change}
      aria-label="Select a portrait" aria-describedby="portrait-help"/>
    <button className="portrait-select" type="button" onClick={() => input.current?.click()} aria-describedby="portrait-help">
      {file && url ? <img src={url} alt="Your selected portrait"/> : <Upload size={26}/>}
      <strong>{file ? 'Change Your Photo' : 'Choose Your Photo'}</strong>
      <span>{file ? file.name : 'JPG or PNG, up to 5 MB'}</span>
    </button>
    {file && <button className="portrait-remove text-button" type="button" onClick={() => { setFile(slug, null); setError(''); }}><X size={15}/>Remove photo</button>}
    <small id="portrait-help">Preview your photo here and attach it in WhatsApp when you send your order.</small>
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}

