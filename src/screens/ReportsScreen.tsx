// ============================================
// Kharcha Manager - Reports / History Screen
// Year > Month (dropdown) > Daily breakdown
// ============================================

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../store';
import {
  CATEGORIES,
  MONTH_NAMES,
  MONTH_NAMES_SHORT,
  Expense,
} from '../types';
import {
  formatCurrencyFull,
  getProgressPercentage,
  getOrdinalSuffix,
  getDaysInMonth,
} from '../utils/helpers';

interface ReportsScreenProps {
  navigation: any;
}

const ReportsScreen: React.FC<ReportsScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const store = useStore();

  const [viewYear, setViewYear] = useState(store.selectedYear);
  const [viewMonth, setViewMonth] = useState(store.selectedMonth);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showAddYearModal, setShowAddYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const availableYears = store.getAvailableYears();
  const monthData = store.getMonthData(viewYear, viewMonth);
  const totalExpenses = store.getTotalExpenses(viewYear, viewMonth);
  const remaining = store.getRemainingBalance(viewYear, viewMonth);
  const progressPct = getProgressPercentage(totalExpenses, monthData.salary);
  const isOverBudget = totalExpenses > monthData.salary && monthData.salary > 0;

  // Group expenses by day
  const expensesByDay = useMemo(() => {
    const map: Record<number, Expense[]> = {};
    monthData.expenses.forEach((e) => {
      const day = parseInt(e.date.split('-')[2], 10);
      if (!map[day]) map[day] = [];
      map[day].push(e);
    });
    return map;
  }, [monthData.expenses]);

  const daysWithData = useMemo(() => {
    return Object.keys(expensesByDay)
      .map(Number)
      .sort((a, b) => b - a);
  }, [expensesByDay]);

  const handleDeleteExpense = (expenseId: string) => {
    store.deleteExpense(viewYear, viewMonth, expenseId);
    setDeleteConfirmId(null);
  };

  const handleMarkLoanReturned = (loanId: string) => {
    store.markLoanReturned(viewYear, viewMonth, loanId);
  };

  const handleAddYear = () => {
    const yr = parseInt(newYearInput, 10);
    if (!isNaN(yr) && yr >= 2020 && yr <= 2099) {
      store.addNewYear(yr);
      setViewYear(yr);
      setNewYearInput('');
      setShowAddYearModal(false);
    }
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
          <Text style={styles.headerTitle}>Reports</Text>

          {/* Year Selector + Add Button */}
          <View style={styles.yearSelector}>
            {availableYears.map((yr) => (
              <TouchableOpacity
                key={yr}
                style={[styles.yearChip, viewYear === yr && styles.yearChipActive]}
                onPress={() => setViewYear(yr)}
              >
                <Text style={[styles.yearChipText, viewYear === yr && styles.yearChipTextActive]}>
                  {yr}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.addYearBtn}
              onPress={() => {
                setNewYearInput(String(Math.max(...availableYears) + 1));
                setShowAddYearModal(true);
              }}
            >
              <Ionicons name="add-circle" size={26} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
          </View>

          {/* Month Dropdown Trigger */}
          <TouchableOpacity
            style={styles.monthDropdownTrigger}
            onPress={() => setShowMonthDropdown(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
            <Text style={styles.monthDropdownText}>
              {MONTH_NAMES[viewMonth - 1]}
            </Text>
            <Ionicons name="chevron-down" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          {/* Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Salary</Text>
                <Text style={[styles.summaryAmount, { color: '#34D399' }]}>
                  {formatCurrencyFull(monthData.salary)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Spent</Text>
                <Text style={[styles.summaryAmount, { color: '#F87171' }]}>
                  {formatCurrencyFull(totalExpenses)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Left</Text>
                <Text style={[styles.summaryAmount, { color: isOverBudget ? '#F87171' : '#818CF8' }]}>
                  {formatCurrencyFull(remaining)}
                </Text>
              </View>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(progressPct, 100)}%`,
                    backgroundColor: isOverBudget ? '#F87171' : '#818CF8',
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{progressPct.toFixed(0)}% of salary spent</Text>
          </View>
        </LinearGradient>

        {/* ─── Loans Section ───────────────── */}
        {monthData.loans.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="cash" size={20} color={theme.colors.warning} />
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Loans</Text>
              </View>
            </View>
            {monthData.loans.map((loan) => (
              <View key={loan.id} style={styles.loanRow}>
                <View style={[styles.loanIcon, { backgroundColor: loan.isReturned ? theme.colors.successLight : theme.colors.warningLight }]}>
                  <Ionicons
                    name={loan.isReturned ? 'checkmark-circle' : 'time'}
                    size={20}
                    color={loan.isReturned ? theme.colors.success : theme.colors.warning}
                  />
                </View>
                <View style={styles.loanInfo}>
                  <Text style={[styles.loanName, { color: theme.colors.text }]}>{loan.personName}</Text>
                  <Text style={[styles.loanDate, { color: theme.colors.textTertiary }]}>
                    {loan.date} {loan.description ? `• ${loan.description}` : ''}
                  </Text>
                </View>
                <View style={styles.loanRight}>
                  <Text style={[styles.loanAmount, { color: theme.colors.warning }]}>
                    {formatCurrencyFull(loan.amount)}
                  </Text>
                  {!loan.isReturned && (
                    <TouchableOpacity
                      onPress={() => handleMarkLoanReturned(loan.id)}
                      style={[styles.returnBtn, { backgroundColor: theme.colors.successLight }]}
                    >
                      <Text style={[styles.returnBtnText, { color: theme.colors.success }]}>
                        Returned
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ─── Daily Breakdown ───────────────── */}
        <View style={styles.dailySection}>
          <Text style={[styles.dailySectionTitle, { color: theme.colors.text }]}>
            Daily Breakdown
          </Text>

          {daysWithData.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
              <Ionicons name="document-text-outline" size={48} color={theme.colors.textTertiary} />
              <Text style={[styles.emptyText, { color: theme.colors.textTertiary }]}>
                No expenses recorded for {MONTH_NAMES[viewMonth - 1]} {viewYear}
              </Text>
            </View>
          ) : (
            daysWithData.map((day) => {
              const dayExpenses = expensesByDay[day] || [];
              const dayTotal = dayExpenses.reduce((s, e) => s + e.amount, 0);
              const isExpanded = expandedDay === day;

              return (
                <View key={day}>
                  <TouchableOpacity
                    style={[styles.dayHeader, { backgroundColor: theme.colors.surface }]}
                    onPress={() => setExpandedDay(isExpanded ? null : day)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.dayLeft}>
                      <View style={[styles.dayBadge, { backgroundColor: theme.colors.primaryLight }]}>
                        <Text style={[styles.dayNum, { color: theme.colors.primary }]}>{day}</Text>
                        <Text style={[styles.daySuffix, { color: theme.colors.primary }]}>
                          {getOrdinalSuffix(day)}
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.dayLabel, { color: theme.colors.text }]}>
                          {MONTH_NAMES_SHORT[viewMonth - 1]} {day}, {viewYear}
                        </Text>
                        <Text style={[styles.dayCount, { color: theme.colors.textTertiary }]}>
                          {dayExpenses.length} expense{dayExpenses.length > 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.dayRight}>
                      <Text style={[styles.dayTotal, { color: theme.colors.error }]}>
                        -{formatCurrencyFull(dayTotal)}
                      </Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={theme.colors.textTertiary}
                      />
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={[styles.dayExpenses, { backgroundColor: theme.colors.surfaceElevated }]}>
                      {dayExpenses.map((expense) => {
                        const catInfo = CATEGORIES.find((c) => c.key === expense.category) || {
                          ...(CATEGORIES.find(c => c.key === 'other')!),
                          label: expense.category,
                        };
                        const isConfirming = deleteConfirmId === expense.id;
                        return (
                          <View key={expense.id} style={styles.expenseRow}>
                            <View style={[styles.expenseIcon, { backgroundColor: (catInfo?.color || '#999') + '20' }]}>
                              <Ionicons
                                name={(catInfo?.icon as any) || 'ellipse'}
                                size={18}
                                color={catInfo?.color || '#999'}
                              />
                            </View>
                            <View style={styles.expenseInfo}>
                              <Text style={[styles.expenseDesc, { color: theme.colors.text }]}>
                                {expense.description}
                              </Text>
                              <Text style={[styles.expenseCat, { color: theme.colors.textTertiary }]}>
                                {catInfo?.label}
                              </Text>
                            </View>
                            <Text style={[styles.expenseAmt, { color: theme.colors.error }]}>
                              -{formatCurrencyFull(expense.amount)}
                            </Text>
                            {/* Delete with inline confirm */}
                            {isConfirming ? (
                              <View style={styles.deleteConfirm}>
                                <TouchableOpacity
                                  onPress={() => handleDeleteExpense(expense.id)}
                                  style={[styles.deleteYes, { backgroundColor: theme.colors.errorLight }]}
                                >
                                  <Ionicons name="checkmark" size={16} color={theme.colors.error} />
                                </TouchableOpacity>
                                <TouchableOpacity
                                  onPress={() => setDeleteConfirmId(null)}
                                  style={[styles.deleteNo, { backgroundColor: theme.colors.borderLight }]}
                                >
                                  <Ionicons name="close" size={16} color={theme.colors.textSecondary} />
                                </TouchableOpacity>
                              </View>
                            ) : (
                              <TouchableOpacity
                                onPress={() => setDeleteConfirmId(expense.id)}
                                style={styles.deleteBtn}
                              >
                                <Ionicons name="trash-outline" size={16} color={theme.colors.error} />
                              </TouchableOpacity>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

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
                const isSelected = m === viewMonth;
                const key = `${viewYear}-${m}`;
                const hasData = !!store.monthsData[key];
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.dropdownItem,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : hasData
                            ? theme.colors.primaryLight
                            : theme.colors.inputBg,
                        borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => {
                      if (!hasData) {
                        store.addNewMonth(viewYear, m);
                      }
                      setViewMonth(m);
                      setShowMonthDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        {
                          color: isSelected
                            ? '#FFFFFF'
                            : hasData
                              ? theme.colors.primary
                              : theme.colors.textTertiary,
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
            <TouchableOpacity onPress={handleAddYear} activeOpacity={0.8}>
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
    scrollContent: {
      paddingBottom: 20,
    },
    // Header
    header: {
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: 20,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFFFFF',
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    // Year
    yearSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 12,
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
    // Summary
    summaryCard: {
      marginHorizontal: 16,
      padding: 16,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.12)',
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    summaryItem: {
      alignItems: 'center',
    },
    summaryLabel: {
      fontSize: 11,
      fontWeight: '500',
      color: 'rgba(255,255,255,0.6)',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 4,
    },
    summaryAmount: {
      fontSize: 16,
      fontWeight: '700',
    },
    progressBar: {
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(255,255,255,0.15)',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },
    progressText: {
      fontSize: 11,
      fontWeight: '500',
      color: 'rgba(255,255,255,0.5)',
      textAlign: 'center',
      marginTop: 6,
    },
    // Section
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
      marginBottom: 12,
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
    // Loans
    loanRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      gap: 12,
    },
    loanIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loanInfo: {
      flex: 1,
    },
    loanName: {
      fontSize: 14,
      fontWeight: '600',
    },
    loanDate: {
      fontSize: 12,
      marginTop: 2,
    },
    loanRight: {
      alignItems: 'flex-end',
      gap: 4,
    },
    loanAmount: {
      fontSize: 14,
      fontWeight: '700',
    },
    returnBtn: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    returnBtnText: {
      fontSize: 11,
      fontWeight: '600',
    },
    // Daily
    dailySection: {
      paddingHorizontal: 16,
      marginTop: 20,
    },
    dailySectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 12,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 14,
      borderRadius: 14,
      marginBottom: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    dayLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    dayBadge: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayNum: {
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 20,
    },
    daySuffix: {
      fontSize: 9,
      fontWeight: '600',
    },
    dayLabel: {
      fontSize: 14,
      fontWeight: '600',
    },
    dayCount: {
      fontSize: 12,
      marginTop: 2,
    },
    dayRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    dayTotal: {
      fontSize: 14,
      fontWeight: '700',
    },
    dayExpenses: {
      marginLeft: 20,
      marginBottom: 8,
      padding: 12,
      borderRadius: 12,
    },
    expenseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      gap: 10,
    },
    expenseIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    expenseInfo: {
      flex: 1,
    },
    expenseDesc: {
      fontSize: 13,
      fontWeight: '600',
    },
    expenseCat: {
      fontSize: 11,
      marginTop: 1,
    },
    expenseAmt: {
      fontSize: 13,
      fontWeight: '700',
    },
    deleteBtn: {
      padding: 8,
      borderRadius: 8,
    },
    deleteConfirm: {
      flexDirection: 'row',
      gap: 4,
    },
    deleteYes: {
      padding: 6,
      borderRadius: 8,
    },
    deleteNo: {
      padding: 6,
      borderRadius: 8,
    },
    // Empty
    emptyCard: {
      alignItems: 'center',
      padding: 40,
      borderRadius: 16,
      gap: 12,
    },
    emptyText: {
      fontSize: 14,
      fontWeight: '500',
      textAlign: 'center',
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

export default ReportsScreen;
