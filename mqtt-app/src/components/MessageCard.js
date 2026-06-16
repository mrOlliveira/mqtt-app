import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Cor por tópico para fácil identificação visual
const TOPIC_COLORS = {
  'sensor/temperatura': '#EF4444',
  'sensor/umidade':     '#3B82F6',
  'sensor/luz':         '#F59E0B',
};

function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('pt-BR', {
    hour:   '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function MessageCard({ message }) {
  const { topic, payload, timestamp } = message;
  const accentColor = TOPIC_COLORS[topic] ?? '#6B7280';
  const topicShort  = topic.split('/').pop(); // ex: "temperatura"

  return (
    <View style={[styles.card, { borderLeftColor: accentColor }]}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={[styles.topicBadge, { backgroundColor: accentColor + '22' }]}>
          <Text style={[styles.topicText, { color: accentColor }]}>{topicShort}</Text>
        </View>
        <Text style={styles.time}>{formatTime(timestamp)}</Text>
      </View>

      {/* Valor recebido */}
      <Text style={styles.payload}>{payload}</Text>

      {/* Tópico completo */}
      <Text style={styles.topicFull}>{topic}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius:     10,
    padding:          14,
    marginVertical:    5,
    marginHorizontal: 16,
    borderLeftWidth:   4,
    // Sombra iOS
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius:  3,
    // Sombra Android
    elevation: 2,
  },
  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:    8,
  },
  topicBadge: {
    paddingHorizontal: 8,
    paddingVertical:   3,
    borderRadius:      12,
  },
  topicText: {
    fontSize:     11,
    fontWeight:  '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  time: {
    fontSize: 12,
    color:    '#9CA3AF',
  },
  payload: {
    fontSize:   22,
    fontWeight: '700',
    color:      '#111827',
    marginBottom: 4,
  },
  topicFull: {
    fontSize: 11,
    color:    '#9CA3AF',
    fontFamily: 'monospace',
  },
});