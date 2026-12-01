export function dateKey(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function addDays(d: Date, n: number): Date { const result = new Date(d); result.setDate(result.getDate() + n); return result; }
export function monday(d: Date): Date { const result = new Date(d); result.setHours(12, 0, 0, 0); return addDays(result, -((result.getDay() + 6) % 7)); }
export function weekDays(d: Date, offset = 0): Date[] { return Array.from({ length: 7 }, (_, i) => addDays(monday(d), offset * 7 + i)); }
