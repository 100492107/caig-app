// Fill product slides from cl/products.csv.
// A slide says { "product": { "asin": "B0CTJGJL2T" } } and gets the name, today's
// checked price and the photo from the matching row. If the price is missing or
// was checked more than 3 days ago, the slide is marked draft and shows "CHECK PRICE".
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const parseCSV = (txt) => {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) {
      if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Short display name: the brand and the thing, without the sales copy.
const shortName = (s) => s.replace(/\s*[,(].*$/, '').trim();

export function resolveProducts(props, CL) {
  const issues = [];
  const used = [];
  const slides = props.slides ?? [];
  if (!slides.some((s) => s.product?.asin)) return { props, issues, used };
  const file = path.join(CL, 'products.csv');
  const rows = existsSync(file) ? parseCSV(readFileSync(file, 'utf8')) : [];
  const out = { ...props, slides: slides.map((s) => {
    if (!s.product?.asin) return s;
    const asin = s.product.asin;
    const r = rows.find((x) => x.affiliate_link.includes(asin) || x.exact_variant.includes(asin));
    if (!r) { issues.push(`no row in products.csv for ${asin}`); return { ...s, product: { ...s.product, name: asin, draft: true } }; }
    const price = parseFloat(r.price_gbp);
    const age = r.date_checked ? Math.round((new Date(today()) - new Date(r.date_checked)) / 864e5) : Infinity;
    const fresh = age <= 3; // older than 3 days: back to draft. Posting day still needs a re-check.
    const img = /\.(jpe?g|png|webp)$/i.test(r.image_source) && existsSync(path.join(CL, r.image_source)) ? r.image_source : undefined;
    if (!Number.isFinite(price)) issues.push(`${shortName(r.product)}: no price yet. Add today's price in the Products tab`);
    else if (!fresh) issues.push(`${shortName(r.product)}: price last checked ${r.date_checked}, more than 3 days ago. Check it again`);
    if (!img) issues.push(`${shortName(r.product)}: no product photo. Drop one on its card in the Products tab`);
    used.push(r);
    return {
      ...s,
      product: {
        ...s.product,
        name: s.product.name ?? shortName(r.product),
        price_gbp: Number.isFinite(price) ? price : undefined,
        image: img,
        draft: !Number.isFinite(price) || !fresh || !img,
      },
    };
  }) };
  return { props: out, issues, used };
}
