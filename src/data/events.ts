import { getCollection } from 'astro:content';

export async function getEvents() {
  return (await getCollection('events')).sort((a, b) =>
    b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id, 'en'));
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function formatEventDate(iso: string) {
  return dateFormat.format(new Date(iso));
}
