import home from '../assets/residencial-home-office.webp';
import streaming from '../assets/residencial-streaming.webp';
import gamer from '../assets/residencial-game.webp';
import small from '../assets/empresarial-pequena-empresa.webp';
import dedicated from '../assets/empresarial-link-dedicado.webp';
import events from '../assets/empresarial-eventos-wifi.webp';
import { site } from './site';

export const differentials = [
  { icon: 'wifi', title: 'Internet de verdade', text: 'Fibra óptica até a sua casa, com planos de 300 MEGA a 1 GIGA.' },
  { icon: 'gauge', title: 'Ultravelocidade', text: 'Planos de 300 MEGA a 1 GIGA para cada jeito de usar a internet.' },
  { icon: 'headset', title: 'Suporte especializado', text: 'Atendimento humano, por WhatsApp, para resolver o que você precisa.' },
  { icon: 'shield', title: 'Conexão confiável', text: 'Estabilidade para trabalhar, estudar, jogar e se divertir.' },
] as const;

export interface Profile {
  title: string;
  text: string;
  image: ImageMetadata;
  alt: string;
  cta: string;
  message: string;
}

export const residential: Profile[] = [
  {
    title: 'Home Office',
    text: 'Velocidade para videoconferências e envio de arquivos, direto da sua casa.',
    image: home,
    alt: 'Pessoa trabalhando em casa com notebook',
    cta: 'Ver planos',
    message: 'Olá! Quero um plano de internet para home office.',
  },
  {
    title: 'Streaming',
    text: 'Filmes e séries para maratonar. Com CDN TV disponível a partir do plano 500 MEGA.',
    image: streaming,
    alt: 'Família assistindo TV na sala',
    cta: 'Ver planos',
    message: 'Olá! Quero um plano de internet para streaming e CDN TV.',
  },
  {
    title: 'Gamer',
    text: 'Fibra óptica para jogar online, com planos de até 1 GIGA.',
    image: gamer,
    alt: 'Jogador em setup gamer',
    cta: 'Ver planos',
    message: 'Olá! Quero um plano de internet para jogos online.',
  },
];

export const business: Profile[] = [
  {
    title: 'Pequenos Negócios',
    text: 'Conexão confiável para manter seu escritório, loja ou consultório sempre online.',
    image: small,
    alt: 'Pequeno comércio com computador e atendimento ao cliente',
    cta: 'Falar com consultor',
    message: 'Olá! Quero internet para o meu negócio.',
  },
  {
    title: 'Link Dedicado',
    text: 'Banda dedicada, IP fixo e SLA para operações críticas. Projeto sob consulta.',
    image: dedicated,
    alt: 'Sala de servidores e infraestrutura de rede',
    cta: 'Falar com consultor',
    message: 'Olá! Quero informações sobre link dedicado.',
  },
  {
    title: 'Eventos & Wi-Fi',
    text: 'Wi-Fi para eventos, hotéis e grandes espaços, com projeto sob medida.',
    image: events,
    alt: 'Evento com muitas pessoas conectadas',
    cta: 'Falar com consultor',
    message: 'Olá! Quero uma solução de Wi-Fi para eventos.',
  },
];

export const marquee = [
  'Internet de verdade',
  'Ultravelocidade',
  'Suporte especializado',
  'Conexão confiável',
  'Fibra óptica',
  'Campina Grande e Cajazeiras',
];

export const subjects = ['Planos e Vendas', 'Suporte Técnico', 'Financeiro', 'Ouvidoria', 'Outros'];

export const faq = [
  {
    q: 'Quais planos de internet a LinkX Telecom oferece?',
    a: 'Oferecemos internet por fibra óptica nos planos de 300 MEGA, 500 MEGA, 700 MEGA e 1 GIGA, a partir de R$ 64,90 por mês, para novos clientes com fidelidade de 12 meses.',
  },
  {
    q: 'Em quais cidades vocês atendem?',
    a: `Atendemos ${site.regions.join(' e ')}. Para confirmar se a fibra chega ao seu endereço, chame nosso atendimento pelo WhatsApp ${site.whatsapp.display} e informe sua rua e bairro.`,
  },
  {
    q: 'O que é o combo Internet + CDN TV?',
    a: 'É uma promoção para novos clientes: internet com CDN TV a partir de R$ 39,90 nos 3 primeiros meses. A CDN TV está disponível somente a partir do plano de 500 MEGA. Consulte as condições completas no atendimento.',
  },
  {
    q: 'Como contrato um plano?',
    a: `Pelo WhatsApp ${site.whatsapp.display}. Informe seu endereço, escolha o plano e nossa equipe cuida do restante do agendamento da instalação.`,
  },
  {
    q: 'Existe fidelidade?',
    a: 'Para novos clientes, os planos têm fidelidade de 12 meses. As condições do contrato são apresentadas antes da contratação.',
  },
  {
    q: 'Como tiro a 2ª via do boleto ou desbloqueio minha conexão?',
    a: 'Pelo aplicativo LinkX Telecom, disponível para iPhone e Android. Você também pode pedir ajuda pelo nosso WhatsApp.',
  },
  {
    q: 'Vocês atendem empresas?',
    a: 'Sim. Temos soluções para pequenos negócios, link dedicado e Wi-Fi para eventos. Fale com um consultor pelo WhatsApp para receber uma proposta.',
  },
  {
    q: 'O chip pré-pago já está disponível?',
    a: 'Ainda não. O chip pré-pago LinkX está em breve. Siga nosso Instagram para saber do lançamento.',
  },
];
