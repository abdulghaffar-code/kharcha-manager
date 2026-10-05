// ============================================
// Kharcha Manager - Main App Entry
// ============================================

import React, { useEffect } from 'react';
import { StatusBar, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { useStore } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';

const AppContent: React.FC = () => {
  const theme = useTheme();
  const { isLoading, initialize } = useStore();

  useEffect(() => {
    initialize();
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
          style={styles.loadingIcon}
        >
          <Text style={styles.loadingEmoji}>💰</Text>
        </LinearGradient>
        <Text style={[styles.loadingTitle, { color: theme.colors.text }]}>
          Kharcha Manager
        </Text>
        <ActivityIndicator
          size="small"
          color={theme.colors.primary}
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar
        barStyle={theme.colors.statusBarStyle === 'dark' ? 'dark-content' : 'light-content'}
        backgroundColor="transparent"
        translucent
      />
      <AppNavigator />
    </>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  loadingEmoji: {
    fontSize: 36,
  },
  loadingTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
});
