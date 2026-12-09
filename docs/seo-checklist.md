# Checklist de SEO e medição

## Já feito no código
- Título, descrição, canonical, Open Graph e Twitter Card
- JSON-LD: `LocalBusiness` (com planos como `Offer`), `WebSite` e `FAQPage`
- `sitemap-index.xml` e `robots.txt`
- HTML semântico, `alt` nas imagens, imagens otimizadas
- Seção de perguntas frequentes e textos com as palavras-chave locais

## Para você fazer (fora do código)
1. Criar o `.env` (copie `.env.example`) com `PUBLIC_GA_ID`, `PUBLIC_META_PIXEL_ID` e `PUBLIC_GSC_VERIFICATION`.
2. **Google Search Console**: adicionar `https://linkxtelecom.net/`, verificar e enviar `https://linkxtelecom.net/sitemap-index.xml`.
3. **Google Meu Negócio**: criar/otimizar a ficha com o mesmo nome, endereço e telefone do site, categoria "Provedor de acesso à Internet", fotos e pedido de avaliações.
4. Conferir se **Cajazeiras** é cidade ou bairro e ajustar `areaServed` em `src/layouts/Base.astro` se necessário.
5. Informar o horário de atendimento (adicionar `openingHoursSpecification` ao JSON-LD).
6. Depois de publicar: testar em Rich Results Test e PageSpeed Insights.

## Eventos medidos (após consentimento)
- `generate_lead` (GA4) / `Lead` (Meta): cliques em WhatsApp, em "Eu quero" de cada plano e envio do formulário, com a origem em `source`.
- `click_app`, `click_phone`, `click_empresas`: cliques nas lojas de app, no telefone e na aba Empresas.
