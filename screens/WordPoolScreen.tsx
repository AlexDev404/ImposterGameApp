import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { MAX_WORD_LENGTH } from '../shared/rules';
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

  const handleAddWord = (event: FormEvent) => {
    event.preventDefault();
    onVibrate();
    const word = newWord.trim();
    if (word && !wordPool.includes(word)) {
      setWordPool([...wordPool, word]);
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
          placeholder="Add a new word..."
          aria-label="New word"
          className="h-12 text-base"
        />
        <Button type="submit" size="icon" className="size-12" aria-label="Add word"><Plus className="size-6" /></Button>
      </form>
      <ul className="-mr-2 min-h-0 grow space-y-2 overflow-y-auto pr-2">
        {wordPool.map(word => (
          <li key={word} className="flex items-center justify-between gap-2 rounded-lg bg-secondary py-1.5 pr-1.5 pl-4">
            <span className="min-w-0 text-lg break-words">{word}</span>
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
        ))}
        {wordPool.length === 0 && (
          <li className="pt-16 text-center text-muted-foreground">
            <p>Your word pool is empty.</p>
            <p>Add some words to play!</p>
          </li>
        )}
      </ul>
    </div>
  );
};

export default WordPoolScreen;
