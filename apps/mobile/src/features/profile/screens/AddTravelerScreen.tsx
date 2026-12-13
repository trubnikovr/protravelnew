import { getApiErrorMessage } from '../../../shared/api/api-errors';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check } from 'lucide-react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type {
  ProfileStackParamList,
  ToursStackParamList,
} from '../../../app/navigation/types';
import { AppTextField, CalendarDateField, PrimaryButton, ScreenHeader, SegmentedRadioGroup } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import { useCreateCustomerTraveler } from '../model/useCustomerTravelers';
import travelerMock from '../data/traveler.mock.json';

type Navigation =
  | NativeStackNavigationProp<ProfileStackParamList, 'AddTraveler'>
  | NativeStackNavigationProp<ToursStackParamList, 'AddBookingTraveler'>;
type Gender = 'male' | 'female';

export function AddTravelerScreen() {
  const navigation = useNavigation<Navigation>();
  const route =
    useRoute<
      RouteProp<
        { AddBookingTraveler: { isCustomerDefault?: boolean } | undefined },
        'AddBookingTraveler'
      >
    >();
  const { t } = useTranslation();
  const [gender, setGender] = useState<Gender>('male');
  const [isCustomer, setIsCustomer] = useState(
    route.params?.isCustomerDefault ?? false,
  );
  const [form, setForm] = useState(() =>
    __DEV__ ? { ...travelerMock } : {
      lastName: '',
      firstName: '',
      middleName: '',
      birthDate: '',
      phone: '',
      email: '',
    },
  );
  const [error, setError] = useState<string | null>(null);
  const createTraveler = useCreateCustomerTraveler();

  const update = (key: keyof typeof form, value: string) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setError(null);
    try {
      await createTraveler.mutateAsync({
        relationship: isCustomer ? 'self' : 'other',
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        middleName: form.middleName.trim() || null,
        gender,
        birthDate: form.birthDate.trim()
          ? new Date(`${form.birthDate.trim()}T00:00:00.000Z`)
          : null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
      });
      navigation.goBack();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, t('profile.travelerSaveError')));
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScreenHeader
        onBack={navigation.goBack}
        title={t('profile.addTraveler')}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <SegmentedRadioGroup
              accessibilityLabel={t('profile.gender')}
              onChange={setGender}
              options={(['male', 'female'] as const).map(item => ({
                value: item,
                label: t(`common.${item}`),
              }))}
              value={gender}
            />
            <AppTextField
              label={t('common.lastName')}
              onChangeText={value => update('lastName', value)}
              value={form.lastName}
            />
            <AppTextField
              label={t('common.firstName')}
              onChangeText={value => update('firstName', value)}
              value={form.firstName}
            />
            <AppTextField
              label={t('common.middleName')}
              onChangeText={value => update('middleName', value)}
              value={form.middleName}
            />
            <CalendarDateField
              label={t('common.birthDate')}
              maxDate={new Date().toISOString().slice(0, 10)}
              onChange={value => update('birthDate', value)}
              value={form.birthDate}
            />
            <AppTextField
              keyboardType="phone-pad"
              label={t('common.phone')}
              onChangeText={value => update('phone', value)}
              value={form.phone}
            />
            <AppTextField
              autoCapitalize="none"
              keyboardType="email-address"
              label={t('common.email')}
              onChangeText={value => update('email', value)}
              value={form.email}
            />
            <Pressable
              onPress={() => setIsCustomer(value => !value)}
              style={styles.checkboxRow}
            >
              <View
                style={[styles.checkbox, isCustomer && styles.checkboxChecked]}
              >
                {isCustomer ? (
                  <Check color={theme.colors.white} size={15} />
                ) : null}
              </View>
              <Text style={styles.checkboxLabel}>
                {t('profile.missingForCustomer')}
              </Text>
            </Pressable>
          </View>
          {error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}
          <PrimaryButton
            disabled={!form.firstName.trim() || !form.lastName.trim()}
            loading={createTraveler.isPending}
            onPress={save}
            title={t('common.save')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: theme.sizes.contentPadding,
  },
  form: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  checkboxRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: theme.spacing.xs,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: theme.colors.border,
    borderRadius: theme.radii.xs,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  checkboxLabel: {
    ...typography.bodySmall,
    color: theme.colors.text,
    marginLeft: theme.spacing.xs,
  },
  error: {
    ...typography.bodySmall,
    color: theme.colors.danger,
    marginBottom: theme.spacing.sm,
  },
});
