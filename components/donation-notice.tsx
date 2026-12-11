'use client';
import { useEffect, useRef, useState } from 'react';
import { Heart, X } from 'lucide-react';

type Notice = { key: string; name: string };
export function DonationNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const dismiss = useRef<() => void>(() => {});
  useEffect(() => {
    const controller = new AbortController();
    const seen = new Set<string>();
    const queue: Notice[] = [];
    let disposed = false;
    let active = false;
    let polling = false;
    let hide: ReturnType<typeof setTimeout> | undefined;
    try {
      const saved = JSON.parse(sessionStorage.getItem('hill-thanks-seen') || '[]');
      if (Array.isArray(saved)) saved.slice(-500).forEach(key => { if (typeof key === 'string') seen.add(key); });
    } catch { /* Storage is optional. */ }
    const showNext = () => {
      if (disposed || active || document.hidden) return;
      const next = queue.shift();
      if (!next) return;
      active = true;
      seen.add(next.key);
      if (seen.size > 500) seen.delete(seen.values().next().value!);
      try { sessionStorage.setItem('hill-thanks-seen', JSON.stringify([...seen])); } catch { /* Storage is optional. */ }
      setNotice(next);
      hide = setTimeout(close, 8000);
    };
    const close = () => {
      clearTimeout(hide);
      setNotice(null);
      // Leave a short gap so each acknowledgement is distinct.
      hide = setTimeout(() => { active = false; showNext(); }, 1500);
    };
    dismiss.current = close;
    const poll = async () => {
      if (disposed || polling || document.hidden) return;
      polling = true;
      try {
        const response = await fetch('/api/donations/recent', { signal: controller.signal, cache: 'no-store' });
        if (!response.ok) return;
        const data = await response.json();
        if (disposed) return;
        if (Array.isArray(data.donations)) for (const item of data.donations) {
          if (typeof item?.key !== 'string' || !/^[a-f0-9]{64}$/.test(item.key) || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 100) continue;
          if (!seen.has(item.key) && !queue.some(entry => entry.key === item.key)) queue.push({ key: item.key, name: item.name });
        }
        showNext();
      } catch { /* Retry on the next poll without interrupting the visitor. */ }
      finally { polling = false; }
    };
    const onVisible = () => { if (!document.hidden) { showNext(); void poll(); } };
    void poll();
    const timer = setInterval(() => { void poll(); }, 5000);
    document.addEventListener('visibilitychange', onVisible);
    return () => { disposed = true; controller.abort(); clearInterval(timer); clearTimeout(hide); document.removeEventListener('visibilitychange', onVisible); dismiss.current = () => {}; };
  }, []);
  if (!notice) return null;
  return <aside className="donation-notice" aria-label="Donation acknowledgement"><span className="donation-notice-icon"><Heart size={20}/></span><div role="status" aria-live="polite" aria-atomic="true"><p>Thank you, <strong>{notice.name}</strong>, for your support.</p></div><button aria-label="Dismiss thank-you note" onClick={() => dismiss.current()}><X size={16}/></button></aside>;
}
