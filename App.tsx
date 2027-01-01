import React, { useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { Screen, Settings, GameState, GameHistoryEntry } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { useButtonClicks } from './hooks/useButtonClicks';
import { useTheme } from './hooks/useTheme';
import { LOCAL_STORAGE_KEYS, DEFAULT_SETTINGS, MAX_HISTORY_SIZE } from './constants';
import { LEVELS, type Level } from './shared/levels';
import type { WordCategory } from './shared/categories';
import { STARTER_WORDS, chooseWords } from './words';
import { pickImposters } from './shared/rules';
import type { Seat } from './lib/api';
import { clearSeat, loadSeat, saveSeat } from './lib/seat';
import { Toaster } from './components/ui/sonner';
import AnimatedBackground from './components/AnimatedBackground';
import HomeScreen from './screens/HomeScreen';
import SetupScreen from './screens/SetupScreen';
import WordPoolScreen from './screens/WordPoolScreen';
import SettingsScreen from './screens/SettingsScreen';
import RevealScreen from './screens/RevealScreen';
import EndScreen from './screens/EndScreen';
import PartyScreen from './screens/PartyScreen';
import RoomScreen from './screens/room/RoomScreen';
import DisplayScreen from './screens/display/DisplayScreen';

/**
 * Links that open a specific screen:
 *   ?room=CODE  join a room (what the QR code points to)
 *   ?tv[=CODE]  act as a TV display
 */
const openedWith = () => {
  const params = new URLSearchParams(window.location.search);
  const roomCode = params.get('room')?.toUpperCase() ?? '';
  const seat = loadSeat();
  if (params.has('tv')) return { screen: Screen.Display, seat: null, roomCode: params.get('tv')!.toUpperCase() };
  if (seat && (!roomCode || roomCode === seat.code)) return { screen: Screen.Room, seat, roomCode };
  return { screen: roomCode ? Screen.Party : Screen.Home, seat: null, roomCode };
};

const App: React.FC = () => {
  const [opened] = useState(openedWith);
  const [screen, setScreen] = useState<Screen>(opened.screen);
  const [seat, setSeat] = useState<Seat | null>(opened.seat);
  const [roomCode, setRoomCode] = useState(opened.roomCode);
  const [wordPool, setWordPool] = useLocalStorage<string[]>(LOCAL_STORAGE_KEYS.WORDS, STARTER_WORDS);
  const [levels, setLevels] = useLocalStorage<Level[]>(LOCAL_STORAGE_KEYS.LEVELS, [...LEVELS]);
  const [categories, setCategories] = useLocalStorage<WordCategory[]>(LOCAL_STORAGE_KEYS.CATEGORIES, []);
  const [settings, setSettings] = useLocalStorage<Settings>(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  const [gameHistory, setGameHistory] = useLocalStorage<GameHistoryEntry[]>(LOCAL_STORAGE_KEYS.GAME_HISTORY, []);
  const [gameState, setGameState] = useState<GameState | null>(null);

  useTheme(settings.theme);
  useButtonClicks(settings.soundEffects && screen !== Screen.Display); // The TV has its own switch

  const words = useMemo(() => chooseWords(wordPool, levels, categories), [wordPool, levels, categories]);
  const wordFilter = { wordCount: words.length, levels, setLevels, categories, setCategories };

  const navigate = (newScreen: Screen) => {
    setScreen(newScreen);
  };

  const takeSeat = (newSeat: Seat) => {
    saveSeat(newSeat);
    setSeat(newSeat);
    window.history.replaceState(null, '', window.location.pathname);
    navigate(Screen.Room);
  };

  /** Back to the home screen, and out of any room or display link. */
  const goHome = useCallback((message?: string) => {
    setSeat(current => {
      if (current) clearSeat(current);
      return null;
    });
    setRoomCode('');
    window.history.replaceState(null, '', window.location.pathname);
    setScreen(Screen.Home);
    if (message) toast(message);
  }, []);

  // Centralized vibration handler to respect user settings
  const handleVibrate = useCallback(() => {
    if (settings.hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(50); // A short, subtle vibration
    }
  }, [settings.hapticFeedback]);

  /**
   * Starts a new game with an adaptive algorithm to select imposters fairly.
   * This function analyzes the last 20 games to determine which player positions
   * have been imposter most frequently and reduces their probability of being
   * chosen again, promoting a more balanced distribution over time.
   */
  const startGame = (playerCount: number, imposterCount: number) => {
    if (words.length === 0) {
        alert("Please add words to the Word Pool before starting a game.");
        return;
    }
    const secretWord = words[Math.floor(Math.random() * words.length)];
    
    // Count how often each position was imposter in past games with this many
    // players, so that the selection can even it out.
    const timesImposter = Array(playerCount).fill(0);
    gameHistory
      .filter(game => game.playerCount === playerCount)
      .flatMap(game => game.imposterIndices)
      .forEach(index => timesImposter[index]++);
    const imposterIndices = pickImposters(timesImposter, imposterCount);

    // Create the final roles array from the selected indices.
    const roles: ('Imposter' | 'Civilian')[] = Array(playerCount).fill('Civilian');
    imposterIndices.forEach(index => {
        roles[index] = 'Imposter';
    });
    
    // Record this game's result to inform future selections.
    // The history is capped at a max size to keep the algorithm relevant.
    const newHistoryEntry: GameHistoryEntry = {
        timestamp: Date.now(),
        playerCount,
        imposterCount,
        imposterIndices,
        secretWord,
    };
    const updatedHistory = [...gameHistory, newHistoryEntry].slice(-MAX_HISTORY_SIZE);
    setGameHistory(updatedHistory);

    setGameState({
        playerCount,
        imposterCount,
        secretWord,
        roles,
    });
    navigate(Screen.Reveal);
  };

  const renderScreen = () => {
    switch (screen) {
      case Screen.Home:
        return <HomeScreen onNavigate={navigate} onVibrate={handleVibrate} />;
      case Screen.Setup:
        return <SetupScreen onStartGame={startGame} onNavigate={navigate} wordFilter={wordFilter} onVibrate={handleVibrate} />;
      case Screen.WordPool:
        return <WordPoolScreen wordPool={wordPool} setWordPool={setWordPool} onNavigate={navigate} onVibrate={handleVibrate} />;
      case Screen.Settings:
        return <SettingsScreen settings={settings} setSettings={setSettings} onNavigate={navigate} onVibrate={handleVibrate} onClearWords={() => setWordPool([])} />;
      case Screen.Reveal:
        // If gameState is null for some reason, safely fallback to the home screen.
        return gameState ? <RevealScreen gameState={gameState} onGameEnd={() => navigate(Screen.End)} onVibrate={handleVibrate} /> : <HomeScreen onNavigate={navigate} onVibrate={handleVibrate} />;
      case Screen.End:
        return <EndScreen onPlayAgain={() => navigate(Screen.Setup)} onGoHome={() => navigate(Screen.Home)} onVibrate={handleVibrate} />;
      case Screen.Party:
        return <PartyScreen initialCode={roomCode} onSeated={takeSeat} onBack={() => goHome()} onVibrate={handleVibrate} />;
      case Screen.Room:
        return seat ? <RoomScreen seat={seat} words={words} wordFilter={wordFilter} onExit={goHome} onVibrate={handleVibrate} /> : <HomeScreen onNavigate={navigate} onVibrate={handleVibrate} />;
      case Screen.Display:
        return <DisplayScreen initialCode={roomCode} onExit={() => goHome()} />;
      default:
        return <HomeScreen onNavigate={navigate} onVibrate={handleVibrate} />;
    }
  };

  return (
    // dvh keeps the bottom buttons clear of mobile browser toolbars.
    <div className="h-dvh w-screen overflow-hidden">
      <AnimatedBackground animate={settings.backgroundAnimation} />
      <main className="relative z-10 flex h-full w-full flex-col items-center justify-center p-4">
        {renderScreen()}
      </main>
      <Toaster position="top-center" />
    </div>
  );
};

export default App;
