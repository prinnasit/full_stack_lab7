import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const WEATHER_API_KEY = 'YOUR_KEY';
const CACHE_KEY = '@lab74_dashboard_cache';

const StatusIndicator = ({ isOnline }) => (
  <View style={styles.statusContainer}>
    <View style={[styles.statusDot, isOnline ? styles.onlineDot : styles.offlineDot]} />
    <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
  </View>
);

export default function Dashboard() {
  const [crypto, setCrypto] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [errorStatus, setErrorStatus] = useState({ crypto: false, weather: false });
  const [cachedData, setCachedData] = useState({ crypto: false, weather: false });

  const apiClient = useMemo(() => {
    const client = axios.create({ timeout: 5000 });

    client.interceptors.response.use(
      (response) => response,
      (error) => {
        const normalizedError = {
          message: error?.message || 'Request failed',
          status: error?.response?.status,
          isNetworkError: !error?.response,
        };
        return Promise.reject(normalizedError);
      }
    );

    return client;
  }, []);

  const saveCache = async (nextCrypto, nextWeather) => {
    const cachePayload = {
      crypto: nextCrypto,
      weather: nextWeather,
      savedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload));
  };

  const loadFromCache = async () => {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setErrorStatus({ crypto: false, weather: false });
    setCachedData({ crypto: false, weather: false });

    const cryptoUrl = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd';
    const weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=13.7563&longitude=100.5018&current_weather=true';

    try {
      const [cryptoResult, weatherResult] = await Promise.allSettled([
        apiClient.get(cryptoUrl),
        apiClient.get(weatherUrl),
      ]);

      let nextCrypto = crypto;
      let nextWeather = weather;
      let cryptoNetworkError = false;
      let weatherNetworkError = false;
      let cryptoApiError = false;
      let weatherApiError = false;
      let cryptoCached = false;
      let weatherCached = false;

      // Check crypto result
      if (cryptoResult.status === 'fulfilled') {
        nextCrypto = cryptoResult.value.data?.bitcoin?.usd;
        setCrypto(nextCrypto ?? null);
      } else {
        // Distinguish between network error and API error
        const error = cryptoResult.reason;
        if (error?.isNetworkError) {
          cryptoNetworkError = true;
        } else {
          cryptoApiError = true;
          setCrypto(null); // Clear data for API errors
        }
      }

      // Check weather result
      if (weatherResult.status === 'fulfilled') {
        const temp = weatherResult.value.data?.current_weather?.temperature;
        nextWeather = typeof temp === 'number' ? `${temp.toFixed(1)}°C` : null;
        setWeather(nextWeather);
      } else {
        // Distinguish between network error and API error
        const error = weatherResult.reason;
        if (error?.isNetworkError) {
          weatherNetworkError = true;
        } else {
          weatherApiError = true;
          setWeather(null); // Clear data for API errors
        }
      }

      // Load cache only for network errors (no internet), not for API errors
      const cached = await loadFromCache();
      
      if (cryptoNetworkError && cached?.crypto !== null) {
        setCrypto(cached.crypto);
        cryptoCached = true;
      }
      
      if (weatherNetworkError && cached?.weather !== null) {
        setWeather(cached.weather);
        weatherCached = true;
      }

      // Determine if we're offline (both have network errors)
      setIsOffline(cryptoNetworkError && weatherNetworkError);

      // Save successful data to cache
      if (!cryptoApiError && !cryptoNetworkError) {
        await saveCache(nextCrypto ?? null, nextWeather ?? null);
      } else if (!weatherApiError && !weatherNetworkError) {
        await saveCache(nextCrypto ?? null, nextWeather ?? null);
      }

      // Set error status (show "Service Unavailable" only for API errors or network errors without cache)
      setErrorStatus({ 
        crypto: cryptoApiError || (cryptoNetworkError && !cryptoCached), 
        weather: weatherApiError || (weatherNetworkError && !weatherCached) 
      });
      
      setCachedData({ crypto: cryptoCached, weather: weatherCached });
    } catch (error) {
      console.error(error);

      // Global error handler - treat as network error and load cache
      const cached = await loadFromCache();
      if (cached) {
        setCrypto(cached.crypto ?? null);
        setWeather(cached.weather ?? null);
        setCachedData({ crypto: cached.crypto !== null, weather: cached.weather !== null });
        setIsOffline(true);
      }
      setErrorStatus({ crypto: !cached?.crypto, weather: !cached?.weather });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <StatusIndicator isOnline={!isOffline} />

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bitcoin Price</Text>
          {cachedData.crypto && <Text style={styles.cachedLabel}>Cached Data</Text>}
        </View>
        {errorStatus.crypto ? (
          <Text style={styles.errorText}>Service Unavailable</Text>
        ) : (
          <Text style={styles.valueText}>{crypto !== null ? `$${crypto}` : '--'}</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bangkok Weather</Text>
          {cachedData.weather && <Text style={styles.cachedLabel}>Cached Data</Text>}
        </View>
        {errorStatus.weather ? (
          <Text style={styles.errorText}>Service Unavailable</Text>
        ) : (
          <Text style={styles.valueText}>{weather || '--'}</Text>
        )}
      </View>

      <Button title="Sync Data" onPress={fetchData} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f6f7fb',
  },
  loader: {
    marginBottom: 18,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 14,
    alignSelf: 'center',
    elevation: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  onlineDot: {
    backgroundColor: '#10b981',
  },
  offlineDot: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  cachedLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f59e0b',
    backgroundColor: '#fef3c7',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  valueText: {
    fontSize: 20,
    color: '#1f2937',
  },
  errorText: {
    fontSize: 18,
    color: '#dc2626',
    fontWeight: '600',
  },
});
