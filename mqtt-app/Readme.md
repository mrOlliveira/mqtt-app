# 📡 MQTT Monitor — React Native + AsyncStorage

App React Native que recebe mensagens de um broker MQTT e persiste o histórico localmente no dispositivo usando AsyncStorage.

---

## 🏗️ Arquitetura da Solução

```
MQTT.fx  →  Broker MQTT  →  Cliente (react-native-mqtt)
                                       │
                                  useState (UI reativa)
                                       │
                               AsyncStorage (persistência local)
```

### Por que AsyncStorage?

- **Sem backend necessário:** os dados ficam no próprio dispositivo.
- **Offline-first:** o histórico carrega mesmo sem internet.
- **Simples e eficiente** para volumes moderados de mensagens de sensores.
- **Persistente entre sessões:** fechar e reabrir o app mantém o histórico.

---

## 📁 Estrutura de Arquivos

```
mqtt-app/
├── App.js                         # Ponto de entrada
├── package.json
└── src/
    ├── hooks/
    │   └── useMQTT.js             # ⭐ Lógica central: MQTT + AsyncStorage
    ├── components/
    │   ├── ConnectionBadge.js     # Indicador visual de status
    │   └── MessageCard.js         # Card de cada mensagem
    └── screens/
        └── HomeScreen.js          # Tela principal com lista e abas
```

---

## ⚙️ Instalação e Execução

### Pré-requisitos
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- App Expo Go no celular **ou** Android Studio / Xcode

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/mqtt-asyncstorage-app
cd mqtt-asyncstorage-app

# 2. Instale as dependências
npm install

# 3. Inicie o projeto
npx expo start

# 4. Escaneie o QR Code com o Expo Go
```

---

## 🔧 Configurando o Broker

Na tela do app, insira o IP ou hostname do seu broker no campo de texto e toque em **Conectar**.

### Broker público para testes
```
broker.hivemq.com   (porta 1883)
```

### Broker local (ex: Mosquitto)
```
192.168.1.100       (substitua pelo IP da sua máquina)
```

---

## 📨 Tópicos Configurados

O app subscreve automaticamente nos seguintes tópicos:

| Tópico               | Cor     | Exemplo de payload |
|----------------------|---------|-------------------|
| `sensor/temperatura` | 🔴 Vermelho | `23.5`        |
| `sensor/umidade`     | 🔵 Azul     | `68`          |
| `sensor/luz`         | 🟡 Amarelo  | `842`         |

Para adicionar tópicos, edite o array `TOPICS` em `src/hooks/useMQTT.js`.

---

## 🗄️ Como a Persistência Funciona

O hook `useMQTT` gerencia todo o ciclo:

```javascript
// 1. Ao iniciar: carrega histórico do AsyncStorage
const raw = await AsyncStorage.getItem('@mqtt_messages');
setMessages(JSON.parse(raw));

// 2. Ao receber mensagem: adiciona ao estado E salva
const newMsg = { id, topic, payload, timestamp };
setMessages(prev => {
  const updated = [...prev, newMsg];
  AsyncStorage.setItem('@mqtt_messages', JSON.stringify(updated)); // persiste
  return updated;
});

// 3. Limite de 100 mensagens para não lotar o dispositivo
const toSave = newMessages.slice(-100);
```

---

## 🧪 Testando com MQTT.fx

1. Abra o **MQTT.fx**
2. Conecte ao mesmo broker configurado no app
3. Na aba **Publish**, insira:
   - **Topic:** `sensor/temperatura`
   - **Message:** `25.3`
4. Clique em **Publish**
5. A mensagem aparecerá no app em tempo real e será salva automaticamente

---

## 📱 Funcionalidades

- ✅ Conexão em tempo real com broker MQTT
- ✅ Histórico persistido no dispositivo (AsyncStorage)
- ✅ Carrega histórico ao reabrir o app
- ✅ Filtra mensagens por tópico (abas)
- ✅ Limite automático de 100 mensagens
- ✅ Botão para limpar histórico
- ✅ Indicador visual de status da conexão
- ✅ Ordenação por mais recente primeiro

---

## 🔗 Dependências

| Pacote | Versão | Uso |
|--------|--------|-----|
| `react-native-mqtt` | ^1.1.3 | Cliente MQTT |
| `@react-native-async-storage/async-storage` | 1.21.0 | Persistência local |
| `expo` | ~50.0.0 | Framework |

---

## 👤 Autor

Desenvolvido como atividade prática da disciplina de IoT / React Native.