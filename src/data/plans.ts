export interface Plan {
  id: string;
  /** Número exibido em destaque (300, 500, 700, 1) */
  speed: number;
  unit: 'MEGA' | 'GIGA';
  /** Rótulo para mensagens e SEO */
  label: string;
  priceInt: number;
  priceCents: string;
  featured?: boolean;
  /** CDN TV disponível a partir do plano 500 MEGA */
  cdnTv: boolean;
}

export const plans: Plan[] = [
  { id: '300', speed: 300, unit: 'MEGA', label: '300 MEGA', priceInt: 64, priceCents: '90', cdnTv: false },
  { id: '500', speed: 500, unit: 'MEGA', label: '500 MEGA', priceInt: 79, priceCents: '90', cdnTv: true, featured: true },
  { id: '700', speed: 700, unit: 'MEGA', label: '700 MEGA', priceInt: 99, priceCents: '90', cdnTv: true },
  { id: '1000', speed: 1, unit: 'GIGA', label: '1 GIGA', priceInt: 129, priceCents: '90', cdnTv: true },
];

export const planPrice = (p: Plan) => `${p.priceInt},${p.priceCents}`;
export const lowestPrice = planPrice(plans[0]);

export const planFeatures = [
  'Fibra óptica',
  'Suporte especializado',
  'Conexão confiável',
];

export const promo = {
  price: '39,90',
  months: 3,
  minPlanLabel: '500 MEGA',
};
