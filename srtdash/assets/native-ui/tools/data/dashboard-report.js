import { choice, label, money, number, persist, record } from './report-tools.js';

const key = 'srtdash.market.v1';
const instruments = [
  ['Dashcoin', 25.42, 'up'], ['LiteCoin', 72.5, 'down'], ['Ethereum', 3210, 'up'], ['Bitcoin Cash', 384.52, 'up'],
];
export const title = () => label('Market breadth', 'Amplitud del mercado', 'اتجاهات السوق');
export const question = () => label('Which assets are trending up?', '¿Qué activos están al alza?', 'ما الأصول الصاعدة؟');
export const matches = text => /^(?:show |summarize |compare )?(?:market trends?|market breadth|rising assets|gainers|market movers)[?.!]*$/i.test(text.trim());

export function changeFilter(trend) {
  return persist(key, { ...record(key, {}), trend });
}

export function report(filter) {
  const data = record(key, {});
  const options = [['', label('All trends', 'Todas las tendencias', 'كل الاتجاهات')], ['up', label('Rising', 'Al alza', 'صاعدة')], ['down', label('Falling', 'A la baja', 'هابطة')]];
  const selected = choice(filter ?? (data.trend), options);
  const items = instruments.filter(row => !selected || row[2] === selected);
  const up = items.filter(row => row[2] === 'up');
  const names = up.map(row => row[0]).join(', ') || '—';
  const summary = label(
    `Rising assets in this view · ${names}. Quotes are simulated.`,
    `Activos al alza en esta vista · ${names}. Precios simulados.`,
    `الأصول الصاعدة في العرض · ${names}. الأسعار تجريبية.`
  );
  const scope = label('Sample quotes', 'Precios de ejemplo', 'أسعار تجريبية');
  return {
    options, selected, summary,
    stats: [
      [label('Assets', 'Activos', 'الأصول'), number(items.length), scope],
      [options[1][1], number(up.length), label('Positive trend', 'Tendencia positiva', 'اتجاه صاعد')],
      [options[2][1], number(items.length - up.length), label('Negative trend', 'Tendencia negativa', 'اتجاه هابط')],
      [label('Rising share', 'Porcentaje al alza', 'نسبة الصعود'), `${number(100 * up.length / items.length)}%`, scope],
    ],
    columns: [label('Asset', 'Activo', 'الأصل'), label('Trend', 'Tendencia', 'الاتجاه'), label('Price', 'Precio', 'السعر')],
    rows: items.map(([name, value, trend]) => ({ cells: [name, options[trend === 'up' ? 1 : 2][1], money(value)], weight: value })),
  };
}
