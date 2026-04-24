import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import type { JobStatus } from '../types';

interface AutocompleteResult {
  title: string;
  artist: string;
}

interface WebSocketContextType {
  send: (message: any) => void;
  autocompleteResults: AutocompleteResult[];
  jobsFeed: JobStatus[];
  connected: boolean;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [autocompleteResults, setAutocompleteResults] = useState<AutocompleteResult[]>([]);
  const [jobsFeed, setJobsFeed] = useState<JobStatus[]>([]);

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: number;

    const connect = () => {
      ws = new WebSocket('ws://localhost:8000/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'autocomplete') {
            setAutocompleteResults(data.results || []);
          } else if (data.type === 'jobs_update') {
            setJobsFeed(data.jobs || []);
          } else if (data.type === 'job_update') {
            // Unused currently since jobs_watch covers everything, 
            // but we can merge it into jobsFeed if needed.
            setJobsFeed(prev => {
              const idx = prev.findIndex(j => j.job_id === data.job_id);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = data;
                return next;
              }
              return [data, ...prev];
            });
          }
        } catch (err) {
          console.error('WS message parse error', err);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
        reconnectTimer = window.setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  const send = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return (
    <WebSocketContext.Provider value={{ send, autocompleteResults, jobsFeed, connected }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const ctx = useContext(WebSocketContext);
  if (!ctx) throw new Error('useWebSocket must be used within a WebSocketProvider');
  return ctx;
}
