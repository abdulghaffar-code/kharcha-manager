// ============================================
// Kharcha Manager - Set Salary Screen
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import { MONTH_NAMES } from '../types';
import { formatCurrencyFull } from '../utils/helpers';

interface SetSalaryScreenProps {
  navigation: any;
}

const SetSalaryScreen: React.FC<SetSalaryScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const { selectedYear, selectedMonth, getCurrentMonthData, setSalary } = useStore();
  const monthData = getCurrentMonthData();
  const [salaryInput, setSalaryInput] = useState(
    monthData.salary > 0 ? String(monthData.salary) : ''
  );

  const handleSave = () => {
    const num = parseFloat(salaryInput);
    if (isNaN(num) || num < 0) {
      Alert.alert('Error', 'Please enter a valid salary amount');
      return;
    }
    setSalary(selectedYear, selectedMonth, num);
    navigation.goBack();
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* ─── Header ───────────────── */}
      <LinearGradient
        colors={[theme.colors.success, '#059669']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Set Salary</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <View style={styles.content}>
        {/* Current Salary */}
        {monthData.salary > 0 && (
          <View style={[styles.currentCard, { backgroundColor: theme.colors.successLight }]}>
            <Text style={[styles.currentLabel, { color: theme.colors.success }]}>
              Current Salary for {MONTH_NAMES[selectedMonth - 1]}
            </Text>
            <Text style={[styles.currentAmount, { color: theme.colors.success }]}>
              {formatCurrencyFull(monthData.salary)}
            </Text>
          </View>
        )}

        {/* Info Text */}
        <Text style={[styles.info, { color: theme.colors.textSecondary }]}>
          Set your salary for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.
          Your remaining balance will be calculated automatically.
        </Text>

        {/* Input */}
        <View style={[styles.inputCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Monthly Salary (PKR)
          </Text>
          <View style={styles.inputRow}>
            <Text style={[styles.currencySymbol, { color: theme.colors.textTertiary }]}>PKR</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text }]}
              placeholder="Enter salary"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
              value={salaryInput}
              onChangeText={setSalaryInput}
              autoFocus
            />
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.8} style={styles.saveBtn}>
          <LinearGradient
            colors={[theme.colors.success, '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveBtnGradient}
          >
            <Ionicons name="wallet" size={22} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save Salary</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: 20,
      paddingHorizontal: 16,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    content: {
      flex: 1,
      padding: 16,
    },
    currentCard: {
      padding: 16,
      borderRadius: 16,
      alignItems: 'center',
      marginBottom: 16,
    },
    currentLabel: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 4,
    },
    currentAmount: {
      fontSize: 28,
      fontWeight: '700',
    },
    info: {
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 20,
    },
    inputCard: {
      padding: 16,
      borderRadius: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    inputLabel: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 12,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    currencySymbol: {
      fontSize: 20,
      fontWeight: '600',
    },
    input: {
      flex: 1,
      fontSize: 32,
      fontWeight: '700',
    },
    saveBtn: {
      marginTop: 24,
      shadowColor: '#10B981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 6,
    },
    saveBtnGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 16,
      gap: 8,
    },
    saveBtnText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });

export default SetSalaryScreen;
