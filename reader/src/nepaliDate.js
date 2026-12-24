import NepaliDate from 'nepali-date-converter';

// Bikram Sambat (BS / Nepali calendar) formatting.
const NE_MONTHS = ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुष', 'माघ', 'फागुन', 'चैत्र'];
const EN_MONTHS = ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
const NE_DAYS = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहिबार', 'शुक्रबार', 'शनिबार'];
const NE_DIGITS = '०१२३४५६७८९';

const toNe = (n) => String(n).replace(/\d/g, (d) => NE_DIGITS[d]);

// Nepali: '५ पुष २०८३'   English: 'Poush 5, 2083 BS (Dec 20, 2026)'
export function bsDate(input, lang = 'ne') {
  if (!input) return '';
  const date = new Date(input);
  const bs = new NepaliDate(date);
  const y = bs.getYear();
  const m = bs.getMonth();
  const d = bs.getDate();
  if (lang === 'ne') return `${toNe(d)} ${NE_MONTHS[m]} ${toNe(y)}`;
  const ad = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  return `${EN_MONTHS[m]} ${d}, ${y} BS (${ad})`;
}

// Today's date with weekday, e.g. 'शनिबार, पुष ५, २०८३'
export function bsToday(lang = 'ne') {
  const now = new Date();
  const weekday = lang === 'ne' ? NE_DAYS[now.getDay()] : now.toLocaleDateString('en-US', { weekday: 'long' });
  return `${weekday}, ${bsDate(now, lang)}`;
}
