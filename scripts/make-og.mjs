// Gera public/og-image.jpg (1200x630) a partir do logo e das cores da marca.
import sharp from 'sharp';

const W = 1200, H = 630;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="a" cx="75%" cy="25%" r="70%"><stop offset="0" stop-color="#004aad" stop-opacity=".9"/><stop offset="1" stop-color="#010814"/></radialGradient>
    <radialGradient id="b" cx="5%" cy="100%" r="60%"><stop offset="0" stop-color="#7ac142" stop-opacity=".55"/><stop offset="1" stop-color="#7ac142" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#010814"/><rect width="100%" height="100%" fill="url(#a)"/><rect width="100%" height="100%" fill="url(#b)"/>
  <circle cx="1030" cy="330" r="190" fill="none" stroke="#7ac142" stroke-width="22" stroke-opacity=".35"/>
  <text x="70" y="330" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="58" fill="#fff">A internet que</text>
  <text x="70" y="410" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="72" fill="#7ac142">CONECTA VOCÊ</text>
  <text x="70" y="480" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="32" fill="#fff" fill-opacity=".85">Fibra óptica em Campina Grande e Cajazeiras</text>
  <rect x="70" y="520" rx="30" width="330" height="60" fill="#7ac142"/>
  <text x="235" y="560" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="28" fill="#010814">A partir de R$ 64,90</text>
</svg>`);
const logo = await sharp('src/assets/logo-horizontal-branca.webp').resize({ width: 420 }).toBuffer();
await sharp(bg).composite([{ input: logo, left: 70, top: 90 }]).jpeg({ quality: 88 }).toFile('public/og-image.jpg');
console.log('og-image.jpg gerado');
