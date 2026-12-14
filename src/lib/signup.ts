import type { Plan } from '../data/plans';
import { site } from '../data/site';

/**
 * Link do auto-cadastro no Link-X (o "link fixo do site"). Vazio = o botão
 * "Assinar online" não aparece e o site segue só com o WhatsApp.
 *
 * `origem=site` diz ao Link-X que o cliente veio daqui; `plano` (velocidade em
 * Mbps) faz o plano escolhido no card já chegar marcado — a continuidade.
 */
export function signupUrl(plan?: Plan): string {
  const base = site.env.signupUrl;
  if (!base) return '';
  const url = new URL(base);
  url.searchParams.set('origem', 'site');
  if (plan) url.searchParams.set('plano', String(plan.unit === 'GIGA' ? plan.speed * 1000 : plan.speed));
  return url.toString();
}
