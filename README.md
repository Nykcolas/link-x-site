# LinkX Telecom — site

Astro 5 + Tailwind v4 + GSAP/Lenis. Site estático.

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 20   # Node 20
npm install
npm run dev       # http://localhost:4321
npm run build     # gera dist/
npm run preview
node scripts/make-og.mjs   # regenera public/og-image.jpg
```

Estrutura da história (scroll): Preloader → Hero (túnel WebGL) → Viagem (cena fixa) → Em casa (cena fixa) → Planos → CDN TV → Empresas → Cobertura → App → FAQ → CTA final → Contato.

Onde editar:
- Textos da jornada, cenas e trilho: `src/data/story.ts`
- Motion: `src/scripts/motion/` (core, preloader, tunnel, journey, rail, reveals)
- Planos e promoção: `src/data/plans.ts`
- WhatsApp, endereço, redes e lojas: `src/data/site.ts`
- Perfis, diferenciais e FAQ: `src/data/services.ts`
- Dados legais e condições da promoção: `src/data/legal.ts`
- Textos legais: `src/content/legal/*.md`
- IDs de GA4/Pixel/Search Console: `.env` (modelo em `.env.example`)

O site antigo está em `legacy/`. Veja `docs/` para os checklists de SEO e jurídico.
