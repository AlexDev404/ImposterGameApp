import { WORD_CATEGORY_NAMES, type WordCategory } from '../shared/categories';
import type { Level } from '../shared/levels';
import { plural } from '../lib/room';
import CategoryField from './CategoryField';
import LevelField from './LevelField';

export interface WordFilterProps {
  wordCount: number;
  levels: Level[];
  setLevels: (levels: Level[]) => void;
  categories: WordCategory[];
  setCategories: (categories: WordCategory[]) => void;
}

/** Which words from this phone's pool to play with. */
const WordFilter = ({ wordCount, levels, setLevels, categories, setCategories }: WordFilterProps) => (
  <>
    <LevelField label="Word difficulty" levels={levels} onChange={setLevels} />
    <CategoryField names={WORD_CATEGORY_NAMES} chosen={categories} onChange={setCategories} />
    <p className="text-sm text-muted-foreground">
      {plural(wordCount, 'word')} to play with, from this phone's word pool. Words you added are always in.
    </p>
  </>
);

export default WordFilter;
