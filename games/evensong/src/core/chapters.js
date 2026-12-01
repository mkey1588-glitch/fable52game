// The fights, by name. A chapter is one boss in one place. Which one a page runs is said in its address:
//   ?chapter=briar      (nothing, or a name nobody knows: the first one, the Drowned Choir)
// This file holds only what the interface needs to offer them (names); what each is built from is in src/chapters.js.
// The address word is `chapter` because `fight` already means a whole test fight (src/dev.js) and `place` puts a
// fighter somewhere.
export const CHAPTER_LIST = [
  { id: 'choir', place: 'The Drowned Choir', boss: 'Ondine, Cantor of the Drowned Choir' },
  { id: 'briar', place: 'The Briar Cloister', boss: 'The Briar King' },
];

/** The chapter an address asks for: its entry in CHAPTER_LIST. */
export function chapterEntry(params) {
  const id = params && typeof params.get === 'function' ? params.get('chapter') : null;
  return CHAPTER_LIST.find((c) => c.id === id) || CHAPTER_LIST[0];
}

/** The address of the same page running another chapter (every other parameter kept; the first chapter needs no word). */
export function chapterUrl(id, href) {
  const u = new URL(href || location.href);
  if (id === CHAPTER_LIST[0].id) u.searchParams.delete('chapter'); else u.searchParams.set('chapter', id);
  return u.toString();
}
