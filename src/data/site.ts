export const SITE_URL = 'https://linkxtelecom.net';

export const site = {
  name: 'LinkX Telecom',
  shortName: 'LinkX',
  url: SITE_URL,
  title: 'LinkX Telecom | Internet Fibra em Campina Grande e Cajazeiras',
  description:
    'Internet fibra em Campina Grande e Cajazeiras: 300 MEGA a 1 GIGA a partir de R$ 64,90/mês. Internet + CDN TV a partir de R$ 39,90 nos 3 primeiros meses.',
  tagline: 'A internet que conecta você aos melhores momentos',
  regions: ['Campina Grande', 'Cajazeiras'],
  whatsapp: {
    number: '5583989029007',
    display: '(83) 98902-9007',
    tel: '+5583989029007',
  },
  address: {
    street: 'R. Leonardo Costa Vasconcelos, 1-51',
    district: 'Malvinas',
    city: 'Campina Grande',
    state: 'PB',
    zip: '58433-269',
    mapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=R.+Leonardo+Costa+Vasconcelos,+1-51+-+Malvinas,+Campina+Grande+-+PB,+58433-269',
  },
  social: {
    instagram: 'https://www.instagram.com/linkxtelecom/',
  },
  apps: {
    ios: 'https://apps.apple.com/br/app/link-x-telecom/id6756694885',
    android: 'https://play.google.com/store/apps/details?id=com.r3r.linkx',
  },
  env: {
    gaId: import.meta.env.PUBLIC_GA_ID ?? '',
    pixelId: import.meta.env.PUBLIC_META_PIXEL_ID ?? '',
    gscVerification: import.meta.env.PUBLIC_GSC_VERIFICATION ?? '',
    // Auto-cadastro no Link-X (ex.: https://empresa.linkx.digital/cadastro). Vazio = só WhatsApp.
    signupUrl: import.meta.env.PUBLIC_SIGNUP_URL ?? '',
  },
} as const;
