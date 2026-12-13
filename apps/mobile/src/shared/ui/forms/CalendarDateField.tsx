import React, {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {CalendarDays, ChevronDown, ChevronLeft, ChevronRight} from 'lucide-react-native';
import {useTranslation} from 'react-i18next';
import {theme, typography} from '../../theme/theme';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxDate?: string;
  disabled?: boolean;
};

export function CalendarDateField({label, value, onChange, maxDate, disabled = false}: Props) {
  const {t, i18n} = useTranslation();
  const [visible, setVisible] = useState(false);
  const [calendarDate, setCalendarDate] = useState(value || todayDate());
  const [showYears, setShowYears] = useState(false);
  const [showMonths, setShowMonths] = useState(false);
  const [yearPage, setYearPage] = useState(() => decadeStart(new Date().getFullYear()));
  const maximumYear = maxDate
    ? Number(maxDate.slice(0, 4))
    : new Date().getFullYear() + 50;
  const visibleYears = Array.from({length: 10}, (_, index) => yearPage + index)
    .filter(year => year >= 1900 && year <= maximumYear);
  const currentCalendarYear = Number(calendarDate.slice(0, 4));
  const currentCalendarMonth = Number(calendarDate.slice(5, 7));

  const openCalendar = () => {
    setCalendarDate(value || todayDate());
    setShowYears(false);
    setShowMonths(false);
    setVisible(true);
  };

  const openYearPicker = (year: number) => {
    setYearPage(decadeStart(year));
    setShowYears(true);
  };

  const selectYear = (year: number) => {
    const month = maxDate && year === maximumYear
      ? String(Math.min(currentCalendarMonth, Number(maxDate.slice(5, 7)))).padStart(2, '0')
      : calendarDate.slice(5, 7) || '01';
    setCalendarDate(`${year}-${month}-01`);
    setShowYears(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{disabled}}
        disabled={disabled}
        onPress={openCalendar}
        style={[styles.field, disabled && styles.disabled]}
      >
        <View style={styles.text}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value ? formatDate(value) : t('common.notSpecified')}</Text>
        </View>
        <CalendarDays color={theme.colors.primary} size={20} />
      </Pressable>
      <Modal animationType="fade" onRequestClose={() => setVisible(false)} transparent visible={visible}>
        <View style={styles.backdrop}>
          <View style={styles.calendarCard}>
            <Text style={styles.title}>{label}</Text>
            {showYears ? (
              <View style={styles.yearPicker}>
                <View style={styles.yearHeader}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('common.previousYears')}
                    disabled={yearPage <= 1900}
                    hitSlop={theme.spacing.xs}
                    onPress={() => setYearPage(page => Math.max(1900, page - 10))}>
                    <ChevronLeft color={yearPage <= 1900 ? theme.colors.textMuted : theme.colors.primary} size={22} />
                  </Pressable>
                  <Text style={styles.yearRange}>
                    {visibleYears.length ? `${visibleYears[0]}–${visibleYears[visibleYears.length - 1]}` : ''}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('common.nextYears')}
                    disabled={yearPage + 10 > maximumYear}
                    hitSlop={theme.spacing.xs}
                    onPress={() => setYearPage(page => page + 10)}>
                    <ChevronRight color={yearPage + 10 > maximumYear ? theme.colors.textMuted : theme.colors.primary} size={22} />
                  </Pressable>
                </View>
                <ScrollView contentContainerStyle={styles.yearGrid}>
                  {visibleYears.map(year => (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{selected: year === currentCalendarYear}}
                      key={year}
                      onPress={() => selectYear(year)}
                      style={[styles.yearOption, year === currentCalendarYear && styles.selectedYear]}>
                      <Text style={[styles.yearText, year === currentCalendarYear && styles.selectedYearText]}>
                        {year}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Pressable onPress={() => setShowYears(false)} style={styles.backToCalendar}>
                  <Text style={styles.closeText}>{t('common.backToCalendar')}</Text>
                </Pressable>
              </View>
            ) : showMonths ? (
              <View style={styles.yearPicker}>
                <View style={styles.yearGrid}>
                  {Array.from({length: 12}, (_, index) => {
                    const month = index + 1;
                    const monthName = new Intl.DateTimeFormat(i18n.language, {month: 'long'}).format(new Date(2000, index, 1));
                    const unavailable = Boolean(maxDate && currentCalendarYear === maximumYear && month > Number(maxDate.slice(5, 7)));
                    return (
                      <Pressable
                        accessibilityRole="radio"
                        accessibilityState={{selected: month === currentCalendarMonth, disabled: unavailable}}
                        disabled={unavailable}
                        key={month}
                        onPress={() => {
                          setCalendarDate(`${currentCalendarYear}-${String(month).padStart(2, '0')}-01`);
                          setShowMonths(false);
                        }}
                        style={[styles.monthOption, month === currentCalendarMonth && styles.selectedYear]}>
                        <Text style={[styles.yearText, unavailable && styles.disabledMonthText, month === currentCalendarMonth && styles.selectedYearText]}>
                          {monthName}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Pressable onPress={() => setShowMonths(false)} style={styles.backToCalendar}>
                  <Text style={styles.closeText}>{t('common.backToCalendar')}</Text>
                </Pressable>
              </View>
            ) : (
              <Calendar
                current={calendarDate}
                initialDate={calendarDate}
                maxDate={maxDate}
                onDayPress={day => { onChange(day.dateString); setVisible(false); }}
                onMonthChange={date => setCalendarDate(`${date.year}-${String(date.month).padStart(2, '0')}-01`)}
                renderHeader={date => date ? (
                  <View style={styles.monthHeader}>
                    <Pressable accessibilityRole="button" accessibilityLabel={t('common.chooseMonth')} onPress={() => setShowMonths(true)} style={styles.headerChoice}>
                      <Text style={styles.monthTitle}>{new Intl.DateTimeFormat(i18n.language, {month: 'long'}).format(new Date(date.getFullYear(), date.getMonth(), 1))}</Text>
                      <ChevronDown color={theme.colors.primary} size={17} />
                    </Pressable>
                    <Pressable accessibilityRole="button" accessibilityLabel={t('common.chooseYear')} onPress={() => openYearPicker(date.getFullYear())} style={styles.headerChoice}>
                      <Text style={styles.monthTitle}>{date.getFullYear()}</Text>
                      <ChevronDown color={theme.colors.primary} size={17} />
                    </Pressable>
                  </View>
                ) : null}
                markedDates={value ? {[value]: {selected: true, selectedColor: theme.colors.primary}} : undefined}
                theme={{
                  backgroundColor: theme.colors.surface,
                  calendarBackground: theme.colors.surface,
                  selectedDayBackgroundColor: theme.colors.primary,
                  todayTextColor: theme.colors.primary,
                  arrowColor: theme.colors.primary,
                  textMonthFontFamily: theme.fonts.semibold,
                  textMonthFontSize: theme.fontSizes.bodyLarge,
                }}
              />
            )}
            <Pressable accessibilityRole="button" onPress={() => setVisible(false)} style={styles.close}>
              <Text style={styles.closeText}>{t('common.cancel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day}.${month}.${year}` : value;
}

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function decadeStart(year: number): number {
  return Math.floor(year / 10) * 10;
}

const styles = StyleSheet.create({
  field: {
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderColor: theme.colors.primary,
    borderRadius: theme.radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: theme.sizes.inputHeight,
    paddingHorizontal: theme.spacing.md,
  },
  disabled: {backgroundColor: theme.colors.white},
  text: {flex: 1},
  label: {...typography.caption, color: theme.colors.textSecondary},
  value: {...typography.body, marginTop: theme.spacing.xxs},
  backdrop: {backgroundColor: theme.colors.overlay, flex: 1, justifyContent: 'center', padding: theme.spacing.md},
  calendarCard: {backgroundColor: theme.colors.surface, borderRadius: theme.radii.md, padding: theme.spacing.md},
  title: {...typography.bodySemibold, marginBottom: theme.spacing.xs},
  monthHeader: {alignItems: 'center', flexDirection: 'row', gap: theme.spacing.xxs, justifyContent: 'center', minHeight: 42},
  headerChoice: {alignItems: 'center', flexDirection: 'row'},
  monthTitle: {...typography.bodySemibold, color: theme.colors.textStrong},
  yearPicker: {height: 330},
  yearHeader: {alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, paddingHorizontal: theme.spacing.sm},
  yearRange: {...typography.bodySemibold},
  yearGrid: {flexDirection: 'row', flexWrap: 'wrap'},
  yearOption: {alignItems: 'center', borderRadius: theme.radii.sm, justifyContent: 'center', minHeight: 48, width: '25%'},
  monthOption: {alignItems: 'center', borderRadius: theme.radii.sm, justifyContent: 'center', minHeight: 48, width: '33.33%'},
  disabledMonthText: {color: theme.colors.textMuted},
  selectedYear: {backgroundColor: theme.colors.primary},
  yearText: {...typography.body, color: theme.colors.textStrong},
  selectedYearText: {color: theme.colors.white, fontFamily: theme.fonts.semibold, fontWeight: theme.fonts.weights.semibold},
  backToCalendar: {alignItems: 'center', padding: theme.spacing.xs},
  close: {alignItems: 'center', padding: theme.spacing.sm},
  closeText: {...typography.bodySemibold, color: theme.colors.primary},
});
