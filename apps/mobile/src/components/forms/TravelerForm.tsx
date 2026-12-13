import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppTextField, CalendarDateField, PrimaryButton, SegmentedRadioGroup } from '../../shared/ui';
import { theme } from '../../shared/theme/theme';

export type TravelerFormValues = {
  firstName: string;
  lastName: string;
  middleName: string;
  gender: 'male' | 'female' | 'unspecified';
  birthDate: string;
  phone: string;
  email: string;
};

type Props = { value: TravelerFormValues; onChange: (value: TravelerFormValues) => void; onSave?: () => void; saving?: boolean };

export function TravelerForm({ value, onChange, onSave, saving }: Props) {
  const { t } = useTranslation();
  const update = <K extends keyof TravelerFormValues>(key: K, next: TravelerFormValues[K]) => onChange({ ...value, [key]: next });
  return <>
    <View style={styles.card}>
      <SegmentedRadioGroup
        accessibilityLabel={t('profile.gender')}
        onChange={gender => update('gender', gender)}
        options={(['male', 'female'] as const).map(gender => ({
          value: gender,
          label: t(`common.${gender}`),
        }))}
        value={value.gender}
      />
      <AppTextField autoCapitalize="words" label={t('profile.travelerFields.lastName')} onChangeText={text => update('lastName', text)} value={value.lastName} />
      <AppTextField autoCapitalize="words" label={t('profile.travelerFields.firstName')} onChangeText={text => update('firstName', text)} value={value.firstName} />
      <AppTextField autoCapitalize="words" label={t('profile.travelerFields.middleName')} onChangeText={text => update('middleName', text)} value={value.middleName} />
      <CalendarDateField
        label={t('profile.travelerFields.birthDate')}
        maxDate={new Date().toISOString().slice(0, 10)}
        onChange={date => update('birthDate', date)}
        value={value.birthDate}
      />
      <AppTextField keyboardType="phone-pad" label={t('profile.travelerFields.phone')} onChangeText={text => update('phone', text)} value={value.phone} />
      <AppTextField autoCapitalize="none" keyboardType="email-address" label={t('profile.travelerFields.email')} onChangeText={text => update('email', text)} value={value.email} />
      {onSave ? <PrimaryButton disabled={!value.firstName.trim() || !value.lastName.trim()} loading={saving} onPress={onSave} title={t('common.save')} /> : null}
    </View>
  </>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderRadius: theme.radii.md, padding: theme.spacing.md, gap: theme.spacing.sm },
});
