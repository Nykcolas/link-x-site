import { site } from '../data/site';

/** Único ponto do site que monta links de WhatsApp. */
export function waUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsapp.number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
