import { useEffect, useState } from 'react';
import type { RoomView } from '../shared/protocol';
import { ApiError, checkSeat, openStream, type Seat } from '../lib/api';

/** The server sends a heartbeat every 15 seconds; two missed ones mean the stream is dead. */
const STALE_MS = 35_000;
const RETRY_MS = 2_000;

interface RoomConnection {
  room: RoomView | null;
  /** False while reconnecting. The last known room stays on screen. */
  live: boolean;
  /** Why this seat no longer exists, once it doesn't. */
  ended: string | null;
}

/** Subscribes to a room and keeps the subscription alive through locked screens and bad wifi. */
export const useRoom = ({ code, token }: Seat): RoomConnection => {
  const [connection, setConnection] = useState<RoomConnection>({ room: null, live: false, ended: null });

  useEffect(() => {
    let source: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let lastSeen = Date.now();
    let stopped = false;

    const stop = () => {
      stopped = true;
      clearTimeout(retry);
      source?.close();
    };
    const end = (message: string) => {
      stop();
      setConnection(current => ({ ...current, live: false, ended: message }));
    };
    const connect = () => {
      clearTimeout(retry);
      source?.close();
      if (stopped) return;
      lastSeen = Date.now();
      const opened = openStream({ code, token });
      source = opened;
      opened.addEventListener('room', event => {
        lastSeen = Date.now();
        setConnection({ room: JSON.parse(event.data), live: true, ended: null });
      });
      opened.addEventListener('ping', () => { lastSeen = Date.now(); });
      opened.addEventListener('gone', event => end(event.data));
      opened.addEventListener('error', () => {
        if (stopped || source !== opened) return;
        opened.close();
        setConnection(current => ({ ...current, live: false }));
        // EventSource hides the reason, so ask: is the seat gone, or just the network?
        checkSeat({ code, token }).then(
          () => { retry = setTimeout(connect, RETRY_MS); },
          error => {
            if (error instanceof ApiError && (error.status === 404 || error.status === 403)) end(error.message);
            else retry = setTimeout(connect, RETRY_MS);
          },
        );
      });
    };
    const reconnectIfStale = (limit: number) => {
      if (Date.now() - lastSeen > limit) connect();
    };
    // Phones suspend hidden tabs; don't wait for the watchdog when one comes back.
    const onWake = () => {
      if (document.visibilityState === 'visible') reconnectIfStale(STALE_MS / 2);
    };

    connect();
    const watchdog = setInterval(() => reconnectIfStale(STALE_MS), 5_000);
    document.addEventListener('visibilitychange', onWake);
    return () => {
      stop();
      clearInterval(watchdog);
      document.removeEventListener('visibilitychange', onWake);
    };
  }, [code, token]);

  return connection;
};
