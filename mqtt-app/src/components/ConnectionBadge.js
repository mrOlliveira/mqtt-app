import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CONNECTION_STATUS } from '../hooks/useMQTT';

// Cores de cada estado
const STATUS_COLORS = {
  [CONNECTION_STATUS.DISCONNECTED]: '#6B7280',
  [CONNECTION_STATUS.CONNECTING]:   '#F59E0B',
  [CONNECTION_STATUS.CONNECTED]:    '#10B981',
  [CONNECTION_STATUS.ERROR]:        '#EF4444',
};

export function ConnectionBadge({ status }) {
  const color = STATUS_COLORS[status] ?? '#6B7280';

  return (
    <View style={[styles.badge, { borderColor: color }]}>
      {/* Bolinha indicadora */}
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems:    'center',
    paddingHorizontal: 12,
    paddingVertical:    6,
    borderRadius:  20,
    borderWidth:    1,
    gap: 6,
  },
  dot: {
    width:        8,
    height:       8,
    borderRadius: 4,
  },
  text: {
    fontSize:   13,
    fontWeight: '600',
  },
});