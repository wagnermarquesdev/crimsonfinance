// Mesmas regras do front-end (src/lib/dates.ts e installments.ts).
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * "Hoje" no fuso do app (padrão: horário de Brasília), não no do servidor.
 * Servidores na nuvem rodam em UTC: às 22h no Brasil já é o dia seguinte lá.
 */
export function todayISO(timeZone = process.env.APP_TIMEZONE || 'America/Sao_Paulo', now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function invoiceMonthFor(date: string, closingDay: number): string {
  const [y, m, d] = date.split('-').map(Number);
  let year = y;
  let month = m;
  if (d > closingDay) {
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return `${year}-${pad(month)}`;
}

export function addMonths(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${pad(month)}-${pad(Math.min(d, lastDay))}`;
}

export function addMonthsToMonth(month: string, n: number): string {
  return addMonths(`${month}-01`, n).slice(0, 7);
}
