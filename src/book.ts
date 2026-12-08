// Keep the authored content and mathematical models unchanged during migration.
import { lessons as authored, sources as references } from './book/lessons.js';
import { curriculum as catalog, modules as moduleList } from './book/curriculum.js';
import { bookModel } from './book/book-model.js';
import type { Lesson, Unit } from './types';

export const lessons = authored as Record<number, Lesson>;
export const sources = references as Record<string, { url: string; title: string; author: string; section: string }>;
export const curriculum = catalog as Unit[];
export const modules = moduleList as [string, string[]][];
export const book = bookModel(curriculum) as {
  ordered: Unit[]; authored: Unit[]; total: number; planned: number; nextPair: Unit[];
};
