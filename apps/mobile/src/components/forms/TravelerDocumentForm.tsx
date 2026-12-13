import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {
  CreateTravelerDocumentRequestDtoTypeEnum,
} from '../../shared/api/generated/v1/models';
import {AppTextField, CalendarDateField, CountrySelectField, PrimaryButton, SegmentedRadioGroup} from '../../shared/ui';
import {theme, typography} from '../../shared/theme/theme';
import {useCountries} from '../../shared/reference/useCountries';

export type TravelerDocumentFormValues = {
  type: CreateTravelerDocumentRequestDtoTypeEnum;
  number: string;
  issuingCountryCode: string;
  issuedAt: string;
  expiresAt: string;
  firstNameLatin: string;
  lastNameLatin: string;
};

type Props = {
  value: TravelerDocumentFormValues;
  onChange: (value: TravelerDocumentFormValues) => void;
  editing: boolean;
  maskedNumber?: string;
  loading: boolean;
  saving: boolean;
  error?: string;
  documentError?: string;
  onSave?: () => void;
};

const types: CreateTravelerDocumentRequestDtoTypeEnum[] = [
  'passport',
  'international_passport',
  'birth_certificate',
  'national_passport',
];

export function TravelerDocumentForm({
  value,
  onChange,
  editing,
  maskedNumber,
  loading,
  saving,
  error,
  documentError,
  onSave,
}: Props) {
  const {t} = useTranslation();
  const countries = useCountries();
  const update = <K extends keyof TravelerDocumentFormValues>(key: K, next: TravelerDocumentFormValues[K]) =>
    onChange({...value, [key]: next});

  return (
    <View style={styles.content}>
      <SegmentedRadioGroup
        accessibilityLabel={t('profile.documentType')}
        columns={2}
        onChange={type => update('type', type)}
        options={types.map(type => ({
          value: type,
          label: t(`profile.documentTypes.${type}`),
        }))}
        value={value.type}
      />
      <AppTextField
        editable={!loading}
        label={t('profile.documentNumber')}
        onChangeText={text => update('number', text)}
        onBlur={() => {
          if (editing && !value.number.trim() && maskedNumber) update('number', maskedNumber);
        }}
        onFocus={() => {
          if (editing && value.number.includes('*')) update('number', '');
        }}
        placeholder={editing ? '' : undefined}
        value={value.number}
      />
      <CountrySelectField
        countries={countries.data ?? []}
        error={countries.isError ? t('profile.countriesLoadError') : undefined}
        label={t('profile.issuingCountry')}
        loading={countries.isPending}
        onChange={code => update('issuingCountryCode', code)}
        value={value.issuingCountryCode}
      />
      <CalendarDateField
        disabled={loading}
        label={t('profile.issuedAt')}
        maxDate={new Date().toISOString().slice(0, 10)}
        onChange={date => update('issuedAt', date)}
        value={value.issuedAt}
      />
      <CalendarDateField
        disabled={loading}
        label={t('profile.expiresAt')}
        onChange={date => update('expiresAt', date)}
        value={value.expiresAt}
      />
      <AppTextField autoCapitalize="characters" label={t('profile.firstNameLatin')} onChangeText={text => update('firstNameLatin', text)} value={value.firstNameLatin} />
      <AppTextField autoCapitalize="characters" label={t('profile.lastNameLatin')} onChangeText={text => update('lastNameLatin', text)} value={value.lastNameLatin} />
      {documentError ? <Text style={styles.error}>{documentError}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {onSave ? <PrimaryButton disabled={loading} loading={saving || loading} onPress={onSave} title={t('profile.saveDocument')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {gap: theme.spacing.sm},
  hint: {...typography.bodySmall, color: theme.colors.textSecondary},
  error: {...typography.bodySmall, color: theme.colors.danger},
});
