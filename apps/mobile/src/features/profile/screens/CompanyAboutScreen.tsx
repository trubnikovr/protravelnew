import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ProfileStackParamList } from '../../../app/navigation/types';
import { apiRequest } from '../../../shared/api/api-client';
import { CompanyAboutResponseDtoFromJSON } from '../../../shared/api/generated/v1/models';
import { theme, typography } from '../../../shared/theme/theme';
import { ScreenHeader } from '../../../shared/ui';

type Props = NativeStackScreenProps<ProfileStackParamList, 'CompanyAbout'>;

export function CompanyAboutScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ['company-about'],
    queryFn: async () => CompanyAboutResponseDtoFromJSON(await apiRequest<unknown>('/app-config/company-about')),
    refetchOnMount: 'always',
  });
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScreenHeader onBack={navigation.goBack} title={t('profile.companyAbout')} />
      <ScrollView contentContainerStyle={styles.content}>
        {query.isPending ? <ActivityIndicator color={theme.colors.primary} /> : null}
        {query.isError ? (
          <>
            <Text style={styles.text}>{t('profile.companyAboutError')}</Text>
            <Pressable accessibilityRole="button" onPress={() => query.refetch()}>
              <Text style={styles.retry}>{t('common.retry')}</Text>
            </Pressable>
          </>
        ) : null}
        {query.data ? <Text style={styles.text}>{query.data.text.trim() || t('profile.companyAboutEmpty')}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: theme.colors.background, flex: 1 },
  content: { padding: theme.sizes.contentPadding },
  text: { ...typography.body, color: theme.colors.text },
  retry: { ...typography.bodySemibold, color: theme.colors.primary, marginTop: theme.spacing.md },
});
