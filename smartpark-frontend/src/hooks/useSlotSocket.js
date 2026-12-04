import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';

function parse(body) {
  try {
    return JSON.parse(body);
  } catch {
    return { message: body };
  }
}

// STOMP over a plain WebSocket at /ws (the backend registers the endpoint without SockJS).
// /topic/slots  -> slot state events      /topic/alerts -> overstay / no-show / cancel alerts
export function useSlotSocket({ onSlotEvent, onAlert }) {
  const [connected, setConnected] = useState(false);
  const handlers = useRef({});
  handlers.current = { onSlotEvent, onAlert };

  useEffect(() => {
    const url =
      import.meta.env.VITE_WS_URL ||
      `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`;
    const client = new Client({
      brokerURL: url,
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        client.subscribe('/topic/slots', (m) => handlers.current.onSlotEvent?.(parse(m.body)));
        client.subscribe('/topic/alerts', (m) => handlers.current.onAlert?.(parse(m.body)));
      },
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });
    client.activate();
    return () => {
      client.deactivate();
    };
  }, []);

  return connected;
}
