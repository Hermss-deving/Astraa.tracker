/** Dates and text helpers. */
const pad = (number) => String(number).padStart(2, '0');

/** Today as "YYYY-MM-DD" in the phone's time zone. */
export function today() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function formatDay(day) {
  if (!day) return '';
  return new Date(`${day}T00:00`).toLocaleDateString('en-GB', { dateStyle: 'medium' });
}

export function ageFrom(birthDate) {
  if (!birthDate) return null;
  const now = today();
  const years = Number(now.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return now.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

export const join = (...parts) => parts.filter(Boolean).join(' · ');
export const byName = (a, b) => a.name.localeCompare(b.name);
