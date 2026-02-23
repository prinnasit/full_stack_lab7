import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

export default function App() {
  const [thb, setThb] = useState('');

  const rates = { USD: 0.028, JPY: 4.15, EUR: 0.026 };

  const convert = (rate) => {
    const trimmed = thb.trim();
    if (trimmed === '') {
      return '0.00';
    }

    const amount = Number(trimmed);
    if (Number.isNaN(amount)) {
      return '0.00';
    }

    return (amount * rate).toFixed(2);
  };

  return (
    <View style={styles.background}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>THB Converter</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter Amount (THB)"
            placeholderTextColor="#b8d3e6"
            keyboardType="decimal-pad"
            value={thb}
            onChangeText={setThb}
          />

          <View style={styles.cardContainer}>
            <CurrencyCard label="USD" value={convert(rates.USD)} />
            <CurrencyCard label="JPY" value={convert(rates.JPY)} />
            <CurrencyCard label="EUR" value={convert(rates.EUR)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const CurrencyCard = ({ label, value }) => (
  <View style={styles.card}>
    <Text style={styles.cardLabel}>{label}</Text>
    <Text style={styles.cardValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#4158D0',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 100,
    paddingBottom: 40,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  input: {
    width: '85%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 15,
    borderRadius: 15,
    fontSize: 20,
    marginBottom: 30,
  },
  cardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 20,
    borderRadius: 20,
    marginVertical: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  cardLabel: {
    color: '#ddd',
    fontSize: 16,
  },
  cardValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
});
