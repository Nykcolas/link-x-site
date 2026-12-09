import { site } from './site';

/**
 * Dados legais da empresa. Preencha os campos vazios assim que tiver as informações.
 * Campos vazios aparecem como [PREENCHER] nas páginas legais e em modo de desenvolvimento,
 * e geram um aviso no build.
 */
export const company = {
  legalName: 'Jailson Ferreira de Araujo', // Razão social (empresário individual)
  tradeName: site.name,
  cnpj: '11.035.843/0001-40',
  stateRegistration: '16.276.886-9', // Inscrição Estadual (PB)
};

export const PLACEHOLDER = '[PREENCHER]';

export function missingLegalFields(): string[] {
  return Object.entries(company)
    .filter(([key, value]) => key !== 'tradeName' && !value)
    .map(([key]) => key);
}

/** Condições da promoção Internet + CDN TV. Vazio = "consulte o atendimento". */
export const promoRules = {
  priceAfterPromo: '', // ex.: "R$ 99,90"
  installationFee: '',
  loyaltyPenalty: '',
  installationDeadline: '',
  validUntil: '',
};

export const consentVersion = 1;
