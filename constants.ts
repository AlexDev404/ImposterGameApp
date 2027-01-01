import { Settings, Theme } from './types';

export const MAX_HISTORY_SIZE = 20;

export const LOCAL_STORAGE_KEYS = {
  WORDS: 'imposter_words',
  LEVELS: 'imposter_levels',
  CATEGORIES: 'imposter_categories',
  TV_SOUND: 'imposter_tv_sound',
  SETTINGS: 'imposter_settings',
  GAME_HISTORY: 'imposter_game_history',
};

export const DEFAULT_SETTINGS: Settings = {
  theme: Theme.System,
  backgroundAnimation: true,
  soundEffects: true,
  hapticFeedback: true,
};
