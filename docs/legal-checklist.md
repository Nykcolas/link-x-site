# Checklist jurídico (validar com advogado/contador)

Os textos em `src/content/legal/*.md` são **modelos** e precisam de revisão antes de publicar.

## 1. Dados da empresa — preencher em `src/data/legal.ts`
- [x] `legalName` (Jailson Ferreira de Araujo, empresário individual)
- [x] `cnpj` e `stateRegistration` (IE-PB)

Enquanto estiverem vazios: aparecem como `[PREENCHER]` nas páginas legais e no modo `npm run dev`; o `npm run build` imprime um aviso.

## 2. Condições da promoção Internet + CDN TV — `promoRules` em `src/data/legal.ts`
- [ ] Valor após os 3 meses
- [ ] Taxa de instalação
- [ ] Multa de fidelidade
- [ ] Prazo de instalação
- [ ] Validade da promoção

## 3. Itens para o advogado confirmar
- [ ] Política de Privacidade, Política de Cookies e Termos de Uso (modelos)
- [ ] Exigências de transparência da oferta (CDC / Decreto 7.962) e da Anatel para prestadoras (plano de serviço, canais de atendimento, ouvidoria, velocidade mínima/qualidade)
- [ ] Texto "fidelidade de 12 meses" e condições do contrato
- [ ] Alegações de marketing ("internet de verdade", "ultravelocidade"): conseguem ser comprovadas?
- [ ] Uso do nome/logo CDN TV, App Store e Google Play
- [ ] Direitos de imagem e origem das fotos em `src/assets/` (algumas podem ser geradas por IA)
- [ ] Registro da marca LinkX

## 4. Cookies / LGPD
- [x] Banner com Aceitar, Recusar e Personalizar (nada pré-marcado)
- [x] GA4 e Meta Pixel só carregam após consentimento e só se houver ID no `.env`
- [x] "Preferências de cookies" no rodapé para revogar
