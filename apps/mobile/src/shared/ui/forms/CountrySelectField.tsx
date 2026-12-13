import React, {useMemo, useState} from 'react';
import {ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Check, ChevronDown, Search, X} from 'lucide-react-native';
import {useTranslation} from 'react-i18next';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ReferenceCountryResponseDto} from '../../api/generated/v1/models';
import {theme, typography} from '../../theme/theme';

type Props = {
  label: string;
  value: string;
  countries: ReferenceCountryResponseDto[];
  loading?: boolean;
  error?: string;
  onChange: (code: string) => void;
};

export function CountrySelectField({label, value, countries, loading = false, error, onChange}: Props) {
  const {t} = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = countries.find(country => country.code === value);
  const options = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return countries;
    return countries.filter(country => `${country.name} ${country.code}`.toLocaleLowerCase().includes(query));
  }, [countries, search]);
  const openSheet = () => { setSearch(''); setOpen(true); };
  const closeSheet = () => setOpen(false);

  return (
    <View style={styles.container}>
      <Pressable accessibilityRole="button" onPress={openSheet} style={styles.field}>
        <View style={styles.text}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{selected?.name ?? (value || t('common.notSpecified'))}</Text>
        </View>
        {loading ? <ActivityIndicator color={theme.colors.primary} /> : <ChevronDown color={theme.colors.textSecondary} size={20} />}
      </Pressable>
      <Modal animationType="slide" onRequestClose={closeSheet} transparent visible={open}>
        <View style={styles.backdrop}>
          <Pressable accessibilityLabel={t('common.cancel')} accessibilityRole="button" onPress={closeSheet} style={StyleSheet.absoluteFill} />
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetPosition}>
            <SafeAreaView edges={['bottom']} style={styles.sheet}>
              <View style={styles.header}>
                <Text style={styles.title}>{label}</Text>
                <Pressable accessibilityLabel={t('common.cancel')} accessibilityRole="button" hitSlop={theme.spacing.sm} onPress={closeSheet}>
                  <X color={theme.colors.textSecondary} size={22} />
                </Pressable>
              </View>
              <View style={styles.searchField}>
                <Search color={theme.colors.textMuted} size={19} />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setSearch}
                  placeholder={t('search.booking.searchCountry')}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  style={styles.search}
                  value={search}
                />
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              {loading && countries.length === 0 ? <ActivityIndicator color={theme.colors.primary} style={styles.loader} /> : null}
              <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
                {options.map(country => {
                  const isSelected = country.code === value;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{selected: isSelected}}
                      key={country.id}
                      onPress={() => { onChange(country.code); closeSheet(); }}
                      style={[styles.option, isSelected && styles.selectedOption]}
                    >
                      <Text style={styles.optionName}>{country.name}</Text>
                      <Text style={styles.code}>{country.code}</Text>
                      {isSelected ? <Check color={theme.colors.primary} size={19} /> : null}
                    </Pressable>
                  );
                })}
                {!loading && options.length === 0 && !error ? <Text style={styles.empty}>{t('search.booking.noCountriesFound')}</Text> : null}
              </ScrollView>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {gap: theme.spacing.xs},
  field: {alignItems: 'center', backgroundColor: theme.colors.white, borderColor: theme.colors.primary, borderRadius: theme.radii.sm, borderWidth: 1, flexDirection: 'row', minHeight: theme.sizes.inputHeight, paddingHorizontal: theme.spacing.md},
  text: {flex: 1},
  label: {...typography.caption, color: theme.colors.textSecondary},
  value: {...typography.body, marginTop: theme.spacing.xxs},
  backdrop: {backgroundColor: theme.colors.overlay, flex: 1, justifyContent: 'flex-end'},
  sheetPosition: {maxHeight: '86%'},
  sheet: {backgroundColor: theme.colors.surface, borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg, maxHeight: '100%', paddingHorizontal: theme.sizes.contentPadding, paddingTop: theme.spacing.md},
  header: {alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing.md},
  title: {...typography.titleSmall},
  searchField: {alignItems: 'center', backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radii.sm, borderWidth: 1, flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.sm, minHeight: theme.sizes.inputHeight, paddingHorizontal: theme.spacing.md},
  search: {...typography.body, flex: 1, minHeight: theme.sizes.inputHeight},
  loader: {marginVertical: theme.spacing.md},
  list: {flexGrow: 0, maxHeight: 420},
  option: {alignItems: 'center', borderBottomColor: theme.colors.divider, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', minHeight: 52, paddingHorizontal: theme.spacing.sm},
  selectedOption: {backgroundColor: theme.colors.primarySoft},
  optionName: {...typography.body, flex: 1},
  code: {...typography.caption, color: theme.colors.textSecondary},
  error: {...typography.bodySmall, color: theme.colors.danger, paddingVertical: theme.spacing.sm},
  empty: {...typography.bodySmall, color: theme.colors.textSecondary, paddingVertical: theme.spacing.sm},
});
