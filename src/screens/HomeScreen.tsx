// ============================================
// Kharcha Manager - Home / Dashboard Screen
// Premium UI with salary, balance, and expense cards
// ============================================

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import { CATEGORIES, MONTH_NAMES, MONTH_NAMES_SHORT } from '../types';
import { formatCurrencyFull, getProgressPercentage } from '../utils/helpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const store = useStore();
  const {
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    getCurrentMonthData,
    getTotalExpenses,
    getRemainingBalance,
    getTotalLoansGiven,
    getExpensesByCategory,
    getAvailableYears,
  } = store;

  const availableYears = getAvailableYears();

  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showAddYearModal, setShowAddYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState('');

  const monthData = getCurrentMonthData();
  const totalExpenses = getTotalExpenses(selectedYear, selectedMonth);
  const remainingBalance = getRemainingBalance(selectedYear, selectedMonth);
  const totalLoans = getTotalLoansGiven(selectedYear, selectedMonth);
  const expByCategory = getExpensesByCategory(selectedYear, selectedMonth);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [selectedMonth]);

  const progressPct = getProgressPercentage(totalExpenses, monthData.salary);
  const isOverBudget = totalExpenses > monthData.salary && monthData.salary > 0;

  // Top category sorted
  const topCategories = Object.entries(expByCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header with Gradient ───────────────── */}
        <LinearGradient
          colors={[theme.colors.headerGradientStart, theme.colors.headerGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerGreeting}>Kharcha Manager</Text>
              <Text style={styles.headerMonth}>
                {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
              </Text>
            </View>
          </View>

          {/* ─── Year Selector + Add ───────────────── */}
          <View style={styles.yearSelector}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.yearChipsRow}
            >
              {availableYears.map((yr) => {
                const isYearSelected = yr === selectedYear;
                return (
                  <TouchableOpacity
                    key={yr}
                    onPress={() => setSelectedYear(yr)}
                    style={[styles.yearChip, isYearSelected && styles.yearChipActive]}
                  >
                    <Text
                      style={[
                        styles.yearChipText,
                        isYearSelected && styles.yearChipTextActive,
                      ]}
                    >
                      {yr}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.addYearBtn}
              onPress={() => {
                setNewYearInput(String(Math.max(...availableYears) + 1));
                setShowAddYearModal(true);
              }}
            >
              <Ionicons name="add-circle" size={28} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
          </View>

          {/* ─── Month Dropdown ───────────────── */}
          <TouchableOpacity
            style={styles.monthDropdownTrigger}
            onPress={() => setShowMonthDropdown(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
            <Text style={styles.monthDropdownText}>
              {MONTH_NAMES[selectedMonth - 1]}
            </Text>
            <Ionicons name="chevron-down" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          {/* ─── Main Balance Card ───────────────── */}
          <Animated.View
            style={[
              styles.balanceCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.balanceRow}>
              <View style={styles.balanceItem}>
                <Text style={[styles.balanceLabel, { color: theme.colors.textSecondary }]}>
                  Salary
                </Text>
                <Text style={[styles.balanceAmount, { color: theme.colors.success }]}>
                  {formatCurrencyFull(monthData.salary)}
                </Text>
              </View>
              <View style={[styles.balanceDivider, { backgroundColor: theme.colors.border }]} />
              <View style={styles.balanceItem}>
                <Text style={[styles.balanceLabel, { color: theme.colors.textSecondary }]}>
                  Remaining
                </Text>
                <Text
                  style={[
                    styles.balanceAmount,
                    { color: isOverBudget ? theme.colors.error : theme.colors.primary },
                  ]}
                >
                  {formatCurrencyFull(remainingBalance)}
                </Text>
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressLabels}>
                <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>
                  Spent: {formatCurrencyFull(totalExpenses)}
                </Text>
                <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>
                  {progressPct.toFixed(0)}%
                </Text>
              </View>
              <View style={[styles.progressBar, { backgroundColor: theme.colors.borderLight }]}>
                <LinearGradient
                  colors={
                    isOverBudget
                      ? [theme.colors.error, '#DC2626']
                      : [theme.colors.gradientStart, theme.colors.gradientEnd]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${Math.min(progressPct, 100)}%` }]}
                />
              </View>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* ─── Quick Stats Row ───────────────── */}
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation.navigate('AddExpense')}
            activeOpacity={0.7}
          >
            <View style={[styles.statIcon, { backgroundColor: theme.colors.primaryLight }]}>
              <Ionicons name="add-circle" size={22} color={theme.colors.primary} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Add Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation.navigate('SetSalary')}
            activeOpacity={0.7}
          >
            <View style={[styles.statIcon, { backgroundColor: theme.colors.successLight }]}>
              <Ionicons name="wallet" size={22} color={theme.colors.success} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Set Salary
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation.navigate('AddLoan')}
            activeOpacity={0.7}
          >
            <View style={[styles.statIcon, { backgroundColor: theme.colors.warningLight }]}>
              <Ionicons name="cash" size={22} color={theme.colors.warning} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Loan Given
            </Text>
          </TouchableOpacity>
        </View>

        {/* ─── Loans Outstanding ───────────────── */}
        {totalLoans > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="cash-outline" size={20} color={theme.colors.warning} />
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                  Loans Outstanding
                </Text>
              </View>
              <Text style={[styles.sectionAmount, { color: theme.colors.warning }]}>
                {formatCurrencyFull(totalLoans)}
              </Text>
            </View>
          </View>
        )}

        {/* ─── Category Breakdown ───────────────── */}
        {topCategories.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="pie-chart-outline" size={20} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                  Top Categories
                </Text>
              </View>
            </View>
            {topCategories.map(([catKey, amount]) => {
              const catInfo = CATEGORIES.find((c) => c.key === catKey) || {
                ...(CATEGORIES.find(c => c.key === 'other')!),
                label: catKey,
              };
              const pct = monthData.salary > 0 ? ((amount / monthData.salary) * 100).toFixed(1) : '0';
              return (
                <View key={catKey} style={styles.categoryRow}>
                  <View style={styles.categoryLeft}>
                    <View style={[styles.categoryDot, { backgroundColor: catInfo?.color || '#999' }]} />
                    <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                      {catInfo?.label || catKey}
                    </Text>
                  </View>
                  <View style={styles.categoryRight}>
                    <Text style={[styles.categoryAmount, { color: theme.colors.text }]}>
                      {formatCurrencyFull(amount)}
                    </Text>
                    <Text style={[styles.categoryPct, { color: theme.colors.textTertiary }]}>
                      {pct}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ─── Recent Expenses ───────────────── */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Recent Expenses
              </Text>
            </View>
            {monthData.expenses.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('Reports')}>
                <Text style={[styles.seeAll, { color: theme.colors.primary }]}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {monthData.expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={theme.colors.textTertiary} />
              <Text style={[styles.emptyText, { color: theme.colors.textTertiary }]}>
                No expenses yet this month
              </Text>
              <Text style={[styles.emptySubtext, { color: theme.colors.textTertiary }]}>
                Tap "Add Expense" to start tracking
              </Text>
            </View>
          ) : (
            monthData.expenses.slice(0, 5).map((expense) => {
              const catInfo = CATEGORIES.find((c) => c.key === expense.category) || {
                ...(CATEGORIES.find(c => c.key === 'other')!),
                label: expense.category,
              };
              return (
                <View key={expense.id} style={styles.expenseRow}>
                  <View style={[styles.expenseIcon, { backgroundColor: (catInfo?.color || '#999') + '20' }]}>
                    <Ionicons
                      name={(catInfo?.icon as any) || 'ellipse'}
                      size={20}
                      color={catInfo?.color || '#999'}
                    />
                  </View>
                  <View style={styles.expenseInfo}>
                    <Text style={[styles.expenseDesc, { color: theme.colors.text }]}>
                      {expense.description || catInfo?.label || 'Expense'}
                    </Text>
                    <Text style={[styles.expenseDate, { color: theme.colors.textTertiary }]}>
                      {expense.date} • {catInfo?.label}
                    </Text>
                  </View>
                  <Text style={[styles.expenseAmount, { color: theme.colors.error }]}>
                    -{formatCurrencyFull(expense.amount)}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ─── Floating Action Button ───────────────── */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* ─── Month Dropdown Modal ───────────────── */}
      <Modal visible={showMonthDropdown} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMonthDropdown(false)}
        >
          <View style={[styles.dropdownContainer, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.dropdownTitle, { color: theme.colors.text }]}>Select Month</Text>
            <View style={styles.dropdownGrid}>
              {MONTH_NAMES.map((name, idx) => {
                const m = idx + 1;
                const isSelected = m === selectedMonth;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.dropdownItem,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.inputBg,
                        borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => {
                      setSelectedMonth(m);
                      setShowMonthDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        {
                          color: isSelected ? '#FFFFFF' : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {MONTH_NAMES_SHORT[idx]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ─── Add Year Modal ───────────────── */}
      <Modal visible={showAddYearModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowAddYearModal(false)}
        >
          <View
            style={[styles.addYearContainer, { backgroundColor: theme.colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <Text style={[styles.dropdownTitle, { color: theme.colors.text }]}>Add New Year</Text>
            <TextInput
              style={[
                styles.yearInput,
                {
                  color: theme.colors.text,
                  backgroundColor: theme.colors.inputBg,
                  borderColor: theme.colors.inputBorder,
                },
              ]}
              placeholder="e.g. 2029"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
              value={newYearInput}
              onChangeText={setNewYearInput}
              maxLength={4}
            />
            <TouchableOpacity
              onPress={() => {
                const yr = parseInt(newYearInput, 10);
                if (!isNaN(yr) && yr >= 2020 && yr <= 2099) {
                  store.addNewYear(yr);
                  setSelectedYear(yr);
                  setNewYearInput('');
                  setShowAddYearModal(false);
                }
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.addYearSaveBtn}
              >
                <Text style={styles.addYearSaveBtnText}>Add Year</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    // Header
    header: {
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: 24,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    headerGreeting: {
      fontSize: 14,
      fontWeight: '500',
      color: 'rgba(255,255,255,0.75)',
      letterSpacing: 0.5,
    },
    headerMonth: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFFFFF',
      marginTop: 2,
    },
    // Year selector
    yearSelector: {
      paddingHorizontal: 16,
      marginBottom: 10,
      gap: 8,
    },
    yearChip: {
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.15)',
    },
    yearChipActive: {
      backgroundColor: '#FFFFFF',
      borderColor: '#FFFFFF',
    },
    yearChipText: {
      fontSize: 14,
      fontWeight: '700',
      color: 'rgba(255,255,255,0.6)',
    },
    yearChipTextActive: {
      color: '#4F46E5',
    },
    // Month selector
    monthSelector: {
      paddingHorizontal: 16,
      marginBottom: 20,
      gap: 6,
    },
    monthChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.12)',
    },
    monthChipActive: {
      backgroundColor: '#FFFFFF',
    },
    monthChipText: {
      fontSize: 13,
      fontWeight: '600',
      color: 'rgba(255,255,255,0.7)',
    },
    monthChipTextActive: {
      color: '#4F46E5',
    },
    // Balance card
    balanceCard: {
      marginHorizontal: 16,
      padding: 20,
      borderRadius: 20,
      backgroundColor: theme.colors.surface,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 6,
    },
    balanceRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    balanceItem: {
      flex: 1,
      alignItems: 'center',
    },
    balanceDivider: {
      width: 1,
      height: 40,
    },
    balanceLabel: {
      fontSize: 12,
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 6,
    },
    balanceAmount: {
      fontSize: 20,
      fontWeight: '700',
    },
    // Progress
    progressContainer: {
      marginTop: 18,
    },
    progressLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    progressLabel: {
      fontSize: 12,
      fontWeight: '500',
    },
    progressBar: {
      height: 8,
      borderRadius: 4,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
    },
    // Stats row
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      marginTop: 20,
      gap: 10,
    },
    statCard: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 16,
      borderRadius: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    statIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    statLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
    // Sections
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
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
    },
    sectionAmount: {
      fontSize: 16,
      fontWeight: '700',
    },
    seeAll: {
      fontSize: 13,
      fontWeight: '600',
    },
    // Category rows
    categoryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 10,
    },
    categoryLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    categoryDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    categoryName: {
      fontSize: 14,
      fontWeight: '500',
    },
    categoryRight: {
      alignItems: 'flex-end',
    },
    categoryAmount: {
      fontSize: 14,
      fontWeight: '600',
    },
    categoryPct: {
      fontSize: 11,
      fontWeight: '500',
      marginTop: 2,
    },
    // Expense rows
    expenseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      gap: 12,
    },
    expenseIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    expenseInfo: {
      flex: 1,
    },
    expenseDesc: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
    },
    expenseDate: {
      fontSize: 12,
      fontWeight: '400',
    },
    expenseAmount: {
      fontSize: 14,
      fontWeight: '700',
    },
    // Empty state
    emptyState: {
      alignItems: 'center',
      paddingVertical: 30,
      gap: 8,
    },
    emptyText: {
      fontSize: 15,
      fontWeight: '600',
    },
    emptySubtext: {
      fontSize: 13,
      fontWeight: '400',
    },
    // FAB
    fab: {
      position: 'absolute',
      bottom: 24,
      right: 20,
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 8,
    },
    fabGradient: {
      width: 56,
      height: 56,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Add Year Btn
    addYearBtn: {
      marginLeft: 2,
    },
    // Month dropdown trigger
    monthDropdownTrigger: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginBottom: 16,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.15)',
      gap: 8,
      alignSelf: 'flex-start',
    },
    monthDropdownText: {
      fontSize: 15,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    // Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dropdownContainer: {
      width: '85%',
      maxWidth: 380,
      borderRadius: 20,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 12,
    },
    dropdownTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 16,
      textAlign: 'center',
    },
    dropdownGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      justifyContent: 'center',
    },
    dropdownItem: {
      width: '30%',
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
    },
    dropdownItemText: {
      fontSize: 14,
      fontWeight: '700',
    },
    // Add Year Modal
    addYearContainer: {
      width: '80%',
      maxWidth: 340,
      borderRadius: 20,
      padding: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 12,
    },
    yearInput: {
      fontSize: 24,
      fontWeight: '700',
      textAlign: 'center',
      paddingVertical: 14,
      borderRadius: 14,
      borderWidth: 1,
      marginBottom: 16,
    },
    addYearSaveBtn: {
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center',
    },
    addYearSaveBtnText: {
      fontSize: 15,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });

export default HomeScreen;
