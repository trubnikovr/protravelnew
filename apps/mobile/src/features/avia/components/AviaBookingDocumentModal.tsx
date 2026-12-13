import { getApiErrorMessage } from '../../../shared/api/api-errors';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { CalendarDays, ChevronDown } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type {
  CreateTravelerDocumentRequestDto,
  TravelerResponseDto,
  TravelerDocumentResponseDto,
} from '../../../shared/api/generated/v1/models';
import { AppTextField, CountrySelectField, PrimaryButton, ScreenHeader, SegmentedRadioGroup } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import { useCountries } from '../../../shared/reference/useCountries';
import {
  createCustomerTraveler,
  createCustomerTravelerDocument,
  updateCustomerTraveler,
  updateCustomerTravelerDocument,
} from '../../profile/api/travelers.api';
import { customerTravelersQueryKey } from '../../profile/model/useCustomerTravelers';
import passportMock from '../data/passport.mock.json';

type Props = {
  visible: boolean;
  travelers: TravelerResponseDto[];
  onClose: () => void;
  onSaved: () => void;
  traveler?: TravelerResponseDto;
  editingDocument?: TravelerDocumentResponseDto;
};

type DocumentType = 'national_passport' | 'international_passport' | 'passport';
type Gender = 'male' | 'female';

function initialPassportForm() {
  return __DEV__ ? { ...passportMock } : {
    firstName: '',
    lastName: '',
    middleName: '',
    birthDate: '',
    number: '',
    issuingCountry: 'UZ',
    expiresAt: '',
    phone: '',
    email: '',
  };
}

export function AviaBookingDocumentModal({
  visible,
  travelers,
  onClose,
  onSaved,
  traveler,
  editingDocument,
}: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [documentType, setDocumentType] =
    useState<DocumentType>('international_passport');
  const [gender, setGender] = useState<Gender>('male');
  const [form, setForm] = useState(initialPassportForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [documentTypeExpanded, setDocumentTypeExpanded] = useState(false);
  const countries = useCountries(visible);
  const hasSelf = useMemo(
    () => travelers.some(traveler => traveler.relationship === 'self'),
    [travelers],
  );

  useEffect(() => {
    if (!visible) return;
    setError(null);
    const passport = traveler?.documents.find(item => item.id === editingDocument?.id);
    setDocumentType(passport?.type === 'national_passport' || passport?.type === 'passport' ? passport.type : 'international_passport');
    setGender(traveler?.gender === 'female' ? 'female' : 'male');
    setForm(traveler ? {
      firstName: passport?.firstNameLatin ?? traveler.firstNameLatin ?? traveler.firstName,
      lastName: passport?.lastNameLatin ?? traveler.lastNameLatin ?? traveler.lastName,
      middleName: traveler.middleName ?? '',
      birthDate: traveler.birthDate ? formatDateInput(traveler.birthDate) : '',
      number: '',
      issuingCountry: passport?.issuingCountryCode ?? 'UZ',
      expiresAt: passport?.expiresAt ? formatDateInput(passport.expiresAt) : '',
      phone: traveler.phone ?? '',
      email: traveler.email ?? '',
    } : initialPassportForm());
    setDocumentTypeExpanded(false);
  }, [visible, traveler, editingDocument?.id]);

  const update = (key: keyof typeof form, value: string) =>
    setForm(current => ({ ...current, [key]: value }));

  const save = async () => {
    setError(null);
    setSaving(true);
    let createdTravelerId: string | null = null;
    try {
      if (
        !/^[A-Za-z][A-Za-z '-]*$/.test(form.firstName.trim()) ||
        !/^[A-Za-z][A-Za-z '-]*$/.test(form.lastName.trim())
      ) {
        setError(t('search.booking.latinNameError'));
        return;
      }
      if (
        (!editingDocument && !form.number.trim()) ||
        !/^[A-Za-z]{2}$/.test(form.issuingCountry.trim()) ||
        (form.expiresAt.trim() && !parseDateInput(form.expiresAt))
      ) {
        setError(t('search.booking.saveError'));
        return;
      }
      if (
        !form.firstName.trim() ||
        !form.lastName.trim() ||
        !parseDateInput(form.birthDate)
      ) {
        setError(t('search.booking.saveError'));
        return;
      }
      const travelerInput = {
        relationship: hasSelf ? 'other' : 'self',
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        middleName: form.middleName.trim() || null,
        gender,
        birthDate: parseDateInput(form.birthDate),
        citizenshipCountryCode: form.issuingCountry.trim().toUpperCase(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
      } as const;
      const owner = traveler
        ? await updateCustomerTraveler(traveler.id, travelerInput)
        : await createCustomerTraveler(travelerInput);
      createdTravelerId = owner.id;

      const document: CreateTravelerDocumentRequestDto = {
        type: documentType,
        number: form.number.trim(),
        issuingCountryCode: form.issuingCountry.trim().toUpperCase(),
        expiresAt: form.expiresAt.trim()
          ? parseDateInput(form.expiresAt)
          : null,
        firstNameLatin: form.firstName.trim().toUpperCase(),
        lastNameLatin: form.lastName.trim().toUpperCase(),
      };
      if (editingDocument && traveler) {
        await updateCustomerTravelerDocument(editingDocument.id, {
          type: documentType,
          ...(form.number.trim() ? { number: form.number.trim() } : {}),
          issuingCountryCode: form.issuingCountry.trim().toUpperCase(),
          expiresAt: form.expiresAt.trim() ? parseDateInput(form.expiresAt) : null,
          firstNameLatin: form.firstName.trim().toUpperCase(),
          lastNameLatin: form.lastName.trim().toUpperCase(),
        });
      } else {
        await createCustomerTravelerDocument(owner.id, document);
      }
      await queryClient.invalidateQueries({ queryKey: customerTravelersQueryKey });
      onSaved();
    } catch (caughtError) {
      if (createdTravelerId) {
        await queryClient.invalidateQueries({
          queryKey: customerTravelersQueryKey,
        });
      }
      setError(getApiErrorMessage(caughtError, t('search.booking.saveError')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent={false}
      visible={visible}
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <ScreenHeader
          onBack={onClose}
          title={t(traveler ? 'search.booking.editPassenger' : 'search.booking.passengerData')}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.subtitle}>{t('search.booking.passengerDataHint')}</Text>
            <SegmentedRadioGroup
              accessibilityLabel={t('search.booking.gender')}
              onChange={setGender}
              options={(['male', 'female'] as const).map(value => ({
                value,
                label: t(`search.booking.${value}`),
              }))}
              value={gender}
            />
            <View style={styles.formCard}>
              <AppTextField
                autoCapitalize="characters"
                label={t('search.booking.lastNameLatin')}
                onChangeText={value => update('lastName', value)}
                value={form.lastName}
              />
              <AppTextField
                autoCapitalize="characters"
                label={t('search.booking.firstNameLatin')}
                onChangeText={value => update('firstName', value)}
                value={form.firstName}
              />
              <AppTextField
                label={t('common.middleName')}
                onChangeText={value => update('middleName', value)}
                value={form.middleName}
              />
              <AppTextField
                label={t('search.booking.birthDate')}
                onChangeText={value => update('birthDate', value)}
                placeholder="01.01.1990"
                trailing={<CalendarDays color={theme.colors.primary} size={19} />}
                value={form.birthDate}
              />
            </View>

            <Text style={styles.label}>{t('search.booking.documentDetails')}</Text>
            <View style={styles.formCard}>
              <Pressable onPress={() => setDocumentTypeExpanded(value => !value)} style={styles.selectField}>
                <View style={styles.selectText}>
                  <Text style={styles.selectLabel}>{t('search.booking.documentType')}</Text>
                  <Text style={styles.selectValue}>{t(`profile.documentTypes.${documentType}`)}</Text>
                </View>
                <ChevronDown color={theme.colors.textSecondary} size={19} />
              </Pressable>
              {documentTypeExpanded ? (
                <View style={styles.documentTypeChoices}>
                  {([
                    ['passport', 'profile.documentTypes.passport'],
                    ['international_passport', 'search.booking.internationalPassport'],
                    ['national_passport', 'search.booking.nationalPassport'],
                  ] as const).map(([value, label]) => (
                    <Pressable key={value} onPress={() => { setDocumentType(value); setDocumentTypeExpanded(false); }} style={styles.documentTypeChoice}>
                      <Text style={styles.choiceText}>{t(label)}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <AppTextField
                autoCapitalize="characters"
                label={t('search.booking.documentNumber')}
                onChangeText={value => update('number', value)}
                placeholder={t('search.booking.documentNumber')}
                value={form.number}
              />
              {editingDocument ? <Text style={styles.subtitle}>{t('search.booking.documentNumberHidden', { number: editingDocument.maskedNumber })}</Text> : null}
              <CountrySelectField
                countries={countries.data ?? []}
                error={countries.isError ? t('profile.countriesLoadError') : undefined}
                label={t('search.booking.issuingCountry')}
                loading={countries.isPending}
                onChange={value => update('issuingCountry', value)}
                value={form.issuingCountry}
              />
              <AppTextField
                label={t('search.booking.expiresAt')}
                onChangeText={value => update('expiresAt', value)}
                placeholder="01.01.2030"
                trailing={<CalendarDays color={theme.colors.primary} size={19} />}
                value={form.expiresAt}
              />
              <AppTextField
                keyboardType="phone-pad"
                label={t('common.phone')}
                onChangeText={value => update('phone', value)}
                placeholder={t('common.phone')}
                value={form.phone}
              />
              <AppTextField
                autoCapitalize="none"
                keyboardType="email-address"
                label={t('common.email')}
                onChangeText={value => update('email', value)}
                placeholder={t('common.email')}
                value={form.email}
              />
            </View>
            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}
            <PrimaryButton
              loading={saving}
              onPress={save}
              title={t('common.save')}
            />
            <Pressable onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.secondaryText}>{t('common.cancel')}</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function parseDateInput(value: string): Date | null {
  const trimmed = value.trim();
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(trimmed);
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const day = match ? Number(match[1]) : Number(isoMatch?.[3]);
  const month = match ? Number(match[2]) : Number(isoMatch?.[2]);
  const year = match ? Number(match[3]) : Number(isoMatch?.[1]);
  if (!day || !month || !year) return null;
  // Birth dates are calendar dates, not instants. Keep them at UTC midnight
  // because the generated API serializer formats Date values with toISOString().
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;
  return date;
}

function formatDateInput(value: Date): string {
  const date = new Date(value);
  return `${String(date.getUTCDate()).padStart(2, '0')}.${String(date.getUTCMonth() + 1).padStart(2, '0')}.${date.getUTCFullYear()}`;
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: theme.colors.background, flex: 1 },
  flex: { flex: 1 },
  content: { padding: theme.sizes.contentPadding, paddingBottom: theme.spacing.xxl },
  subtitle: { ...typography.bodySmall, marginBottom: theme.spacing.md },
  label: { ...typography.bodySemibold, marginBottom: theme.spacing.sm },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  choiceText: { ...typography.bodySmall },
  selectField: {
    alignItems: 'center',
    borderColor: theme.colors.primary,
    borderRadius: theme.radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
    minHeight: theme.sizes.inputHeight,
    paddingHorizontal: theme.spacing.sm,
  },
  selectText: { flex: 1 },
  selectLabel: { ...typography.inputPlaceholder, marginBottom: theme.sizes.inputLabelGap },
  selectValue: { ...typography.inputValue },
  documentTypeChoices: { marginBottom: theme.spacing.sm },
  documentTypeChoice: { paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm },
  secondaryText: { ...typography.bodySemibold, color: theme.colors.primary },
  cancelButton: { alignItems: 'center', marginTop: theme.spacing.md, padding: theme.spacing.sm },
  error: { ...typography.bodySmall, color: theme.colors.danger, marginBottom: theme.spacing.sm },
});
