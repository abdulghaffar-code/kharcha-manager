// ============================================
// Kharcha Manager - Add Expense Screen
// Beautiful form with category selection
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import { CATEGORIES, ExpenseCategory } from '../types';
import { getTodayString } from '../utils/helpers';

interface AddExpenseScreenProps {
  navigation: any;
}

const AddExpenseScreen: React.FC<AddExpenseScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const { selectedYear, selectedMonth, addExpense } = useStore();

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('other');
  const [customCategory, setCustomCategory] = useState('');
  const [date, setDate] = useState(getTodayString());
  const [dayInput, setDayInput] = useState(String(new Date().getDate()));

  const handleSave = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    // Build date from day input
    const day = parseInt(dayInput, 10);
    if (isNaN(day) || day < 1 || day > 31) {
      Alert.alert('Error', 'Please enter a valid day (1-31)');
      return;
    }

    const expenseDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    let finalCategory = selectedCategory;
    if (selectedCategory === 'other' && customCategory.trim()) {
      finalCategory = customCategory.trim();
    }

    addExpense(selectedYear, selectedMonth, {
      amount: numAmount,
      category: finalCategory,
      description: description.trim() || CATEGORIES.find(c => c.key === finalCategory)?.label || finalCategory || 'Expense',
      date: expenseDate,
    });

    navigation.goBack();
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ───────────────── */}
        <LinearGradient
          colors={[theme.colors.headerGradientStart, theme.colors.headerGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Expense</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>

        {/* ─── Amount Input ───────────────── */}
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

        {/* ─── Date (Day) Input ───────────────── */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Day of Month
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

        {/* ─── Description ───────────────── */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Description (Optional)
          </Text>
          <TextInput
            style={[styles.textInput, { color: theme.colors.text, backgroundColor: theme.colors.inputBg, borderColor: theme.colors.inputBorder }]}
            placeholder="What did you spend on?"
            placeholderTextColor={theme.colors.textTertiary}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* ─── Category Selector ───────────────── */}
        <View style={[styles.inputGroup, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
            Category
          </Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.filter(c => c.key !== 'loan_given').map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: isSelected ? cat.color + '20' : theme.colors.inputBg,
                      borderColor: isSelected ? cat.color : theme.colors.inputBorder,
                    },
                  ]}
                  onPress={() => setSelectedCategory(cat.key)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={18}
                    color={isSelected ? cat.color : theme.colors.textTertiary}
                  />
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: isSelected ? cat.color : theme.colors.textSecondary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedCategory === 'other' && (
            <View style={{ marginTop: 12 }}>
              <TextInput
                style={[styles.textInput, { color: theme.colors.text, backgroundColor: theme.colors.inputBg, borderColor: theme.colors.inputBorder }]}
                placeholder="Enter Custom Category (e.g., Medicine)"
                placeholderTextColor={theme.colors.textTertiary}
                value={customCategory}
                onChangeText={setCustomCategory}
              />
            </View>
          )}
        </View>

        {/* ─── Save Button ───────────────── */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.8} style={styles.saveBtn}>
          <LinearGradient
            colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveBtnGradient}
          >
            <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save Expense</Text>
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
    // Header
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
    // Amount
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
    // Input groups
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
    // Category grid
    categoryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    categoryChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1.5,
      gap: 6,
    },
    categoryChipText: {
      fontSize: 13,
      fontWeight: '600',
    },
    // Save button
    saveBtn: {
      marginHorizontal: 16,
      marginTop: 20,
      shadowColor: '#6366F1',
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

export default AddExpenseScreen;
