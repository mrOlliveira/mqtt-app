import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mqtt_messages';
const MAX_MESSAGES = 100; // limite para não lotar o dispositivo
const TOPICS = ['sensor/temperatura', 'sensor/umidade', 'sensor/luz'];

export const CONNECTION_STATUS = {
  DISCONNECTED: 'Desconectado',
  CONNECTING:   'Conectando...',
  CONNECTED:    'Conectado',
  ERROR:        'Erro de conexão',
};

export function useMQTT(brokerUrl, port = 1883) {
  const clientRef                     = useRef(null);
  const [messages,  setMessages]      = useState([]);
  const [status,    setStatus]        = useState(CONNECTION_STATUS.DISCONNECTED);
  const [isLoading, setIsLoading]     = useState(true);

  useEffect(() => {
    loadMessagesFromStorage();
  }, []);

  useEffect(() => {
    if (!brokerUrl) return;
    connectToBroker();

    return () => disconnectFromBroker();
  }, [brokerUrl]);

  const loadMessagesFromStorage = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setMessages(saved);
      }
    } catch (error) {
      console.error('[Storage] Erro ao carregar:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveMessagesToStorage = useCallback(async (newMessages) => {
    try {
      // Mantém apenas as últimas MAX_MESSAGES para não lotar o disco
      const toSave = newMessages.slice(-MAX_MESSAGES);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.error('[Storage] Erro ao salvar:', error);
    }
  }, []);

  const addMessage = useCallback((topic, payload) => {
    const newMsg = {
      id:        Date.now().toString(),
      topic,
      payload:   payload.toString(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => {
      const updated = [...prev, newMsg];
      saveMessagesToStorage(updated); 
      return updated;
    });
  }, [saveMessagesToStorage]);

  const connectToBroker = useCallback(() => {
    // Importação dinâmica para compatibilidade com Expo
    const mqtt = require('react-native-mqtt');

    setStatus(CONNECTION_STATUS.CONNECTING);

    const clientId = `rn_client_${Math.random().toString(16).substr(2, 8)}`;

    mqtt.createClient({
      uri:      `mqtt://${brokerUrl}:${port}`,
      clientId,
      keepalive: 60,
      protocolLevel: 4,
      clean:    true,
    }).then((client) => {
      clientRef.current = client;

      // Eventos do cliente
      client.on('closed',  () => setStatus(CONNECTION_STATUS.DISCONNECTED));
      client.on('error',   (err) => {
        console.error('[MQTT] Erro:', err);
        setStatus(CONNECTION_STATUS.ERROR);
      });
      client.on('message', (data) => {
        addMessage(data.topic, data.data);
      });
      client.on('connect', () => {
        setStatus(CONNECTION_STATUS.CONNECTED);
        TOPICS.forEach((topic) => {
          client.subscribe(topic, 0);
        });
      });

      client.connect();
    }).catch((err) => {
      console.error('[MQTT] Falha ao criar cliente:', err);
      setStatus(CONNECTION_STATUS.ERROR);
    });
  }, [brokerUrl, port, addMessage]);

  const disconnectFromBroker = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
  }, []);

  const clearHistory = useCallback(async () => {
    setMessages([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const getMessagesByTopic = useCallback((topic) => {
    return messages.filter((m) => m.topic === topic);
  }, [messages]);

  return {
    messages,
    status,
    isLoading,
    clearHistory,
    getMessagesByTopic,
    topics: TOPICS,
  };
}