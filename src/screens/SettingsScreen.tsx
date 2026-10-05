// ============================================
// Kharcha Manager - Settings Screen
// Theme toggle, app info, and data management
// ============================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsScreenProps {
  navigation: any;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const { themeMode, toggleTheme } = useStore();
  const isDark = themeMode === 'dark';

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your expense records, salary data, and loans. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Done', 'All data has been cleared. Please restart the app.');
          },
        },
      ]
    );
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* ─── Header ───────────────── */}
        <LinearGradient
          colors={[theme.colors.headerGradientStart, theme.colors.headerGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Settings</Text>
        </LinearGradient>

        {/* ─── Appearance ───────────────── */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            APPEARANCE
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.primaryLight }]}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.settingDesc, { color: theme.colors.textTertiary }]}>
                  {isDark ? 'Currently using dark theme' : 'Currently using light theme'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.colors.border, true: theme.colors.primaryLight }}
              thumbColor={isDark ? theme.colors.primary : '#F3F4F6'}
            />
          </View>
        </View>

        {/* ─── About ───────────────── */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            ABOUT
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.accentLight }]}>
                <Ionicons name="information-circle" size={20} color={theme.colors.accent} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                  Kharcha Manager
                </Text>
                <Text style={[styles.settingDesc, { color: theme.colors.textTertiary }]}>
                  Version 1.0.0
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.successLight }]}>
                <Ionicons name="shield-checkmark" size={20} color={theme.colors.success} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                  Data Storage
                </Text>
                <Text style={[styles.settingDesc, { color: theme.colors.textTertiary }]}>
                  All data is stored locally on your device
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.warningLight }]}>
                <Ionicons name="cash" size={20} color={theme.colors.warning} />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                  Currency
                </Text>
                <Text style={[styles.settingDesc, { color: theme.colors.textTertiary }]}>
                  PKR (Pakistani Rupee)
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ─── Danger Zone ───────────────── */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.error }]}>
            DANGER ZONE
          </Text>

          <TouchableOpacity
            style={[styles.dangerBtn, { backgroundColor: theme.colors.errorLight }]}
            onPress={handleClearData}
            activeOpacity={0.7}
          >
            <Ionicons name="trash" size={20} color={theme.colors.error} />
            <Text style={[styles.dangerBtnText, { color: theme.colors.error }]}>
              Clear All Data
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    header: {
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: 20,
      paddingHorizontal: 20,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    section: {
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 16,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: 14,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    settingIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingLabel: {
      fontSize: 15,
      fontWeight: '600',
    },
    settingDesc: {
      fontSize: 12,
      marginTop: 2,
    },
    dangerBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 12,
      gap: 8,
    },
    dangerBtnText: {
      fontSize: 15,
      fontWeight: '600',
    },
  });

export default SettingsScreen;
