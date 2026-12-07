'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';

/**
 * Listener klik untuk link Google Maps → event `get_directions`.
 * (Event `whatsapp_click` sekarang dikirim oleh LeadCapture saat form WhatsApp dikirim.)
 * Parameter diambil dari atribut data-cta / data-product / data-category pada link.
 */
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      if (a.href.startsWith('https://www.google.com/maps/') || a.href.startsWith('https://maps.google.com/') || a.href.startsWith('https://maps.app.goo.gl/')) {
        track('get_directions', { cta_location: a.dataset.cta, product_name: a.dataset.product, product_category: a.dataset.category });
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
