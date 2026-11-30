// Cấu hình hiển thị (Settings): chỉ đổi cách hiển thị, không quy đổi tỷ giá
export const fmt = { lang: 'vi', cur: 'VND' };
const LOC = { vi: 'vi-VN', en: 'en-US' };
const CUR_LOC = { VND: 'vi-VN', USD: 'en-US', EUR: 'de-DE' };
export const money = (n) => new Intl.NumberFormat(CUR_LOC[fmt.cur] || 'vi-VN', { style: 'currency', currency: fmt.cur, maximumFractionDigits: fmt.cur === 'VND' ? 0 : 2 }).format(Number(n) || 0);
export const date = (d) => new Date(d).toLocaleDateString(LOC[fmt.lang] || 'vi-VN');
export const dateTime = (d) => new Date(d).toLocaleString(LOC[fmt.lang] || 'vi-VN');
export const compact = (n) => new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(n);
