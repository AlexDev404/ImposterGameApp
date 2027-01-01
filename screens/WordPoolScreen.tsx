import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { MAX_WORD_LENGTH } from '../shared/rules';
import { STARTER_WORDS, labelsOf } from '../words';
import { WORD_CATEGORY_NAMES } from '../shared/categories';
import { LEVEL_NAMES } from '../shared/levels';
import { Screen } from '../types';
import ScreenHeader from '../components/ScreenHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface WordPoolScreenProps {
  wordPool: string[];
  setWordPool: (words: string[]) => void;
  onNavigate: (screen: Screen) => void;
  onVibrate: () => void;
}

const WordPoolScreen = ({ wordPool, setWordPool, onNavigate, onVibrate }: WordPoolScreenProps) => {
  const [newWord, setNewWord] = useState('');

  // The box for new words doubles as a search, which also shows if a word is already in.
  const word = newWord.trim();
  const search = word.toLowerCase();
  const matches = wordPool.filter(other => other.toLowerCase().includes(search));
  const isNew = word !== '' && !matches.some(other => other.toLowerCase() === search);

  const handleAddWord = (event: FormEvent) => {
    event.preventDefault();
    onVibrate();
    if (isNew) {
      setWordPool([word, ...wordPool]);
      setNewWord('');
    }
  };

  const handleRemoveWord = (wordToRemove: string) => {
    onVibrate();
    setWordPool(wordPool.filter(word => word !== wordToRemove));
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col">
      <ScreenHeader title="Word Pool" onBack={() => { onVibrate(); onNavigate(Screen.Home); }} />
      <form onSubmit={handleAddWord} className="my-4 flex gap-2">
        <Input
          value={newWord}
          maxLength={MAX_WORD_LENGTH}
          onChange={event => setNewWord(event.target.value)}
          placeholder="Find or add a word..."
          aria-label="Find or add a word"
          className="h-12 text-base"
        />
        <Button type="submit" disabled={!isNew} size="icon" className="size-12" aria-label="Add word"><Plus className="size-6" /></Button>
      </form>
      <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">
        {search ? `${matches.length} of ${wordPool.length} words` : `${wordPool.length} words`}
      </p>
      <ul className="-mr-2 min-h-0 grow space-y-2 overflow-y-auto pr-2">
        {matches.map(word => {
          const label = labelsOf(word);
          return (
          <li key={word} className="flex items-center justify-between gap-2 rounded-lg bg-secondary py-1.5 pr-1.5 pl-4">
            <span className="min-w-0 grow text-lg break-words">{word}</span>
            <span className="text-sm text-muted-foreground">{label ? `${WORD_CATEGORY_NAMES[label.category]} · ${LEVEL_NAMES[label.level]}` : 'Yours'}</span>
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-imposter"
              aria-label={`Remove ${word}`}
              onClick={() => handleRemoveWord(word)}
            >
              <Trash2 className="size-5" />
            </Button>
          </li>
          );
        })}
        {wordPool.length === 0 && (
          <li className="pt-16 text-center text-muted-foreground">
            <p>Your word pool is empty.</p>
            <p>Add some words to play!</p>
            <Button className="mt-6" onClick={() => { onVibrate(); setWordPool(STARTER_WORDS); }}>
              Use the {STARTER_WORDS.length} starter words
            </Button>
          </li>
        )}
      </ul>
    </div>
  );
};

export default WordPoolScreen;
