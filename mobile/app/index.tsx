import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { type EngineInfo, getEngineInfo } from 'expo-wordcraft-engine';

export default function BootstrapScreen() {
  const [info, setInfo] = useState<EngineInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getEngineInfo()
      .then((result) => {
        if (active) setInfo(result);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : String(err));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>WordCraft Android</Text>
        <Text style={styles.subtitle}>Rust Native Engine Bootstrap</Text>
        {error ? (
          <Text style={styles.error}>Engine error: {error}</Text>
        ) : info ? (
          <View style={styles.metrics}>
            <Text style={styles.metric}>Engine: {info.name} v{info.version}</Text>
            <Text style={styles.metric}>Commands registered: {info.commandCount}</Text>
            <Text style={styles.metric}>RTL / Arabic: {info.supportsRtl ? 'Enabled' : 'Disabled'}</Text>
            <Text style={styles.metric}>View modes: {info.viewModes.join(', ')}</Text>
          </View>
        ) : (
          <ActivityIndicator size="small" color="#1D4ED8" />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#475569',
  },
  metrics: {
    gap: 6,
    marginTop: 8,
  },
  metric: {
    fontSize: 14,
    color: '#1E293B',
  },
  error: {
    fontSize: 14,
    color: '#B91C1C',
  },
});
