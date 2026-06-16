import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  TextInput, StyleSheet, Alert, ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useMQTT } from '../hooks/useMQTT';
import { ConnectionBadge } from '../components/ConnectionBadge';
import { MessageCard } from '../components/MessageCard';

export function HomeScreen() {
  const [brokerInput, setBrokerInput] = useState('broker.hivemq.com');
  const [brokerUrl,   setBrokerUrl]   = useState('broker.hivemq.com');
  const [activeTab,   setActiveTab]   = useState('all'); // 'all' | topic name

  const { messages, status, isLoading, clearHistory, getMessagesByTopic, topics } = useMQTT(brokerUrl);

  // Mensagens filtradas pelo tab ativo
  const visibleMessages = activeTab === 'all'
    ? messages
    : getMessagesByTopic(activeTab);

  const handleClear = () => {
    Alert.alert(
      'Limpar histórico',
      'Apagar todas as mensagens salvas no dispositivo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar',   style: 'destructive', onPress: clearHistory },
      ],
    );
  };

  const handleConnect = () => {
    setBrokerUrl(brokerInput.trim());
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Carregando histórico...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── Cabeçalho ── */}
      <View style={styles.header}>
        <Text style={styles.title}>MQTT Monitor</Text>
        <ConnectionBadge status={status} />
      </View>

      <View style={styles.brokerRow}>
        <TextInput
          style={styles.input}
          value={brokerInput}
          onChangeText={setBrokerInput}
          placeholder="IP ou hostname do broker"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity style={styles.connectBtn} onPress={handleConnect}>
          <Text style={styles.connectBtnText}>Conectar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabsRow}>
        {/* Aba "Todos" */}
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.tabActive]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
            Todos ({messages.length})
          </Text>
        </TouchableOpacity>

        {topics.map((topic) => {
          const label = topic.split('/').pop();
          const count = getMessagesByTopic(topic).length;
          return (
            <TouchableOpacity
              key={topic}
              style={[styles.tab, activeTab === topic && styles.tabActive]}
              onPress={() => setActiveTab(topic)}
            >
              <Text style={[styles.tabText, activeTab === topic && styles.tabTextActive]}>
                {label} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>


      {visibleMessages.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📡</Text>
          <Text style={styles.emptyText}>Aguardando mensagens...</Text>
          <Text style={styles.emptyHint}>
            Publique em um dos tópicos pelo MQTT.fx
          </Text>
        </View>
      ) : (
        <FlatList
          data={[...visibleMessages].reverse()} 
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageCard message={item} />}
          contentContainerStyle={styles.list}
        />
      )}

      {messages.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {messages.length} mensagem{messages.length !== 1 ? 's' : ''} salvas no dispositivo
          </Text>
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearBtn}>Limpar</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingHorizontal: 16,
    paddingTop:        12,
    paddingBottom:      8,
  },
  title: {
    fontSize:   22,
    fontWeight: '800',
    color:      '#111827',
  },
  brokerRow: {
    flexDirection:  'row',
    paddingHorizontal: 16,
    paddingBottom:     10,
    gap: 8,
  },
  input: {
    flex:              1,
    backgroundColor:  '#FFFFFF',
    borderRadius:      10,
    paddingHorizontal: 12,
    paddingVertical:    9,
    fontSize:          14,
    color:            '#111827',
    borderWidth:        1,
    borderColor:       '#E5E7EB',
  },
  connectBtn: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical:    9,
    borderRadius:      10,
    justifyContent:   'center',
  },
  connectBtnText: {
    color:      '#FFFFFF',
    fontWeight: '700',
    fontSize:    14,
  },
  tabsRow: {
    flexDirection:  'row',
    paddingHorizontal: 16,
    gap:  6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical:    6,
    borderRadius:      20,
    backgroundColor:  '#FFFFFF',
    borderWidth:        1,
    borderColor:       '#E5E7EB',
  },
  tabActive: {
    backgroundColor: '#6366F1',
    borderColor:     '#6366F1',
  },
  tabText: {
    fontSize:   12,
    fontWeight: '600',
    color:      '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  list: {
    paddingVertical: 4,
  },
  centered: {
    flex:           1,
    justifyContent: 'center',
    alignItems:     'center',
    gap: 8,
  },
  loadingText: {
    marginTop: 12,
    color:     '#6B7280',
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    fontSize:   16,
    fontWeight: '600',
    color:      '#374151',
  },
  emptyHint: {
    fontSize: 13,
    color:    '#9CA3AF',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  footer: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingHorizontal: 16,
    paddingVertical:   12,
    backgroundColor:  '#FFFFFF',
    borderTopWidth:    1,
    borderTopColor:   '#E5E7EB',
  },
  footerText: {
    fontSize: 12,
    color:    '#6B7280',
  },
  clearBtn: {
    fontSize:   13,
    fontWeight: '600',
    color:      '#EF4444',
  },
});