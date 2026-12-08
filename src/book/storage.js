/**
 * Read older browser records without embedding a personal prefix in public code.
 * The current key wins. An ambiguous collection of older records is left alone.
 * This reads only local browser storage; it never uploads or deletes records.
 * @param {Storage} storage
 * @param {string} key
 * @param {string} legacySuffix
 */
export function readCompatibleStorage(storage, key, legacySuffix) {
  const current = storage.getItem(key);
  if (current !== null) return current;
  const matches = [];
  for (let index = 0; index < storage.length; index++) {
    const candidate = storage.key(index);
    if (candidate && candidate !== key && candidate.endsWith(legacySuffix)) matches.push(candidate);
  }
  return matches.length === 1 ? storage.getItem(matches[0]) : null;
}
