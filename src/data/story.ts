/** Textos e estrutura da narrativa. Edite aqui para mudar a história do site. */

export const journey = {
  title: 'Da nossa fibra até a sua casa',
  captions: [
    { n: '01', title: 'Fibra óptica de verdade', text: 'O sinal viaja por fibra óptica, a tecnologia feita para velocidade.' },
    { n: '02', title: 'Ultravelocidade', text: 'De 300 MEGA a 1 GIGA: você escolhe a velocidade do seu jeito.' },
    { n: '03', title: 'Conexão confiável', text: 'E suporte especializado para quando você precisar.' },
  ],
};

export const home = {
  kicker: 'Chegou na sua casa',
  title: 'Para cada momento, uma velocidade',
  /** Plano sugerido para cada cena, na mesma ordem de `residential` em services.ts */
  planIds: ['300', '500', '700'],
};

export const rail = [
  { id: 'home', label: 'Sinal' },
  { id: 'viagem', label: 'Viagem' },
  { id: 'em-casa', label: 'Em casa' },
  { id: 'planos', label: 'Planos' },
  { id: 'contato', label: 'Contato' },
];

export const finalCta = {
  kicker: 'Sua vez',
  title: 'Pronto para acelerar?',
  text: 'Fale com a gente pelo WhatsApp e descubra o plano ideal para o seu endereço.',
};
