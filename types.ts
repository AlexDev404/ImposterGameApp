export enum Screen {
  Home,
  Setup,
  WordPool,
  Settings,
  Reveal,
  End,
  Party,
  Room,
  Display,
}

/** Saved on people's devices by number, so never reuse or renumber these. */
export enum Theme {
  Terminal = 0,
  Dark = 1,
  Forest = 2,
  Light = 3,
  System = 4,
  Midnight = 5,
  Bubblegum = 6,
  Sunset = 7,
}

export interface Settings {
  theme: Theme;
  backgroundAnimation: boolean;
  soundEffects: boolean;
  hapticFeedback: boolean;
}

export interface GameState {
  playerCount: number;
  imposterCount: number;
  secretWord: string;
  roles: ('Imposter' | 'Civilian')[];
}

export interface GameHistoryEntry {
  timestamp: number;
  playerCount: number;
  imposterCount: number;
  imposterIndices: number[];
  secretWord: string;
}
