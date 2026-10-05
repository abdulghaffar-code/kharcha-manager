// ============================================
// Kharcha Manager - Add Loan Screen
// Track money given to someone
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
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import { getTodayString } from '../utils/helpers';

interface AddLoanScreenProps {
  navigation: any;
}

const AddLoanScreen: React.FC<AddLoanScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const { selectedYear, selectedMonth, addLoan } = useStore();

  const [amount, setAmount] = useState('');
  const [personName, setPersonName] = useState('');
  const [description, setDescription] = useState('');
  const [dayInput, setDayInput] = useState(String(new Date().getDate()));

  const handleSave = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (!personName.trim()) {
      Alert.alert('Error', 'Please enter the person\'s name');
      return;
    }

    const day = parseInt(dayInput, 10);
    const loanDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    addLoan(selectedYear, selectedMonth, {
      amount: numAmount,
      personName: personName.trim(),
      description: description.trim(),
      date: loanDate,
    });

    navigation.goBack();
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ───────────────── */}
        <LinearGradient
          colors={[theme.colors.warning, '#D97706']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Loan</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>

        {/* Amount */}
        <View style={styles.amountSection}>
          <Text style={[styles.currencyLabel, { color: theme.colors.textSecondary }]}>PKR</Text>
          <TextInput
            style={[styles.amountInput, { color: theme.colors.text }]}
            placeholder="0"
            placeholderTextColor={theme.colors.textTertiary}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            autoFocus
          />
        </View>

        {/* Person Name */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Given To (Person Name)
          </Text>
          <TextInput
            style={[styles.textInput, { color: theme.colors.text, backgroundColor: theme.colors.inputBg, borderColor: theme.colors.inputBorder }]}
            placeholder="Who did you give money to?"
            placeholderTextColor={theme.colors.textTertiary}
            value={personName}
            onChangeText={setPersonName}
          />
        </View>

        {/* Day */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Date
          </Text>
          <View style={styles.dayInputRow}>
            <TextInput
              style={[styles.dayInput, { color: theme.colors.text, backgroundColor: theme.colors.inputBg, borderColor: theme.colors.inputBorder }]}
              placeholder="Day"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
              value={dayInput}
              onChangeText={setDayInput}
              maxLength={2}
            />
            <Text style={[styles.monthYearLabel, { color: theme.colors.textTertiary }]}>
              / {String(selectedMonth).padStart(2, '0')} / {selectedYear}
            </Text>
          </View>
        </View>

        {/* Description */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Note (Optional)
          </Text>
          <TextInput
            style={[styles.textInput, { color: theme.colors.text, backgroundColor: theme.colors.inputBg, borderColor: theme.colors.inputBorder }]}
            placeholder="Any details about this loan..."
            placeholderTextColor={theme.colors.textTertiary}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Save */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.8} style={styles.saveBtn}>
          <LinearGradient
            colors={[theme.colors.warning, '#D97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveBtnGradient}
          >
            <Ionicons name="cash" size={22} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save Loan</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 40,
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
    amountSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 32,
      gap: 8,
    },
    currencyLabel: {
      fontSize: 22,
      fontWeight: '600',
    },
    amountInput: {
      fontSize: 48,
      fontWeight: '700',
      textAlign: 'center',
      minWidth: 120,
    },
    inputGroup: {
      marginHorizontal: 16,
      marginBottom: 12,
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
      marginBottom: 10,
    },
    textInput: {
      fontSize: 15,
      fontWeight: '500',
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    dayInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    dayInput: {
      fontSize: 18,
      fontWeight: '600',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      width: 70,
      textAlign: 'center',
    },
    monthYearLabel: {
      fontSize: 16,
      fontWeight: '500',
    },
    saveBtn: {
      marginHorizontal: 16,
      marginTop: 20,
      shadowColor: '#F59E0B',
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

export default AddLoanScreen;
