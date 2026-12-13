import React, { useEffect, useRef, type PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  View,
  type AlertButton,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { LockKeyhole, RefreshCw, Smartphone } from 'lucide-react-native';
import { MOBILE_APP_VERSION } from '../../shared/app-version';
import { getMobileAppConfig } from './api/app-status.api';
import { PrimaryButton } from '../../shared/ui';
import { theme, typography } from '../../shared/theme/theme';

const statusQueryKey = ['mobile', 'app-status'] as const;
export function AppStatusGate({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery({
    queryKey: [...statusQueryKey, MOBILE_APP_VERSION],
    queryFn: ({ signal }) => getMobileAppConfig(
      Platform.OS === 'ios' ? 'ios' : 'android',
      MOBILE_APP_VERSION,
      signal,
    ),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  const promptedVersion = useRef<string | null>(null);

  useEffect(() => {
    if (!data?.updateRecommended || promptedVersion.current === data.currentVersion) return;
    promptedVersion.current = data.currentVersion;
    const storeUrl = data.storeUrl;
    const buttons: AlertButton[] = [
      { text: t('common.cancel'), style: 'cancel' },
    ];
    if (storeUrl) buttons.push({ text: t('appStatus.updateNow'), onPress: () => openStore(storeUrl) });
    Alert.alert(
      t('appStatus.recommendedTitle'),
      t('appStatus.recommendedMessage', { version: data.currentVersion }),
      buttons,
    );
  }, [data, t]);

  const handleRequiredUpdate = async () => {
    if (data?.storeUrl) {
      await openStore(data.storeUrl);
      return;
    }
    await refetch();
  };

  if (isPending) return <StatusLoading />;
  if (data?.isConfigured && !data.mobileEnabled) return <StatusScreen
    icon={<LockKeyhole color={theme.colors.primary} size={34} />}
    title={t('appStatus.unavailableTitle')}
    message={t('appStatus.unavailableMessage')}
  />;
  if (data?.isConfigured && data.updateRequired) return <StatusScreen
    icon={<Smartphone color={theme.colors.primary} size={34} />}
    title={t('appStatus.updateRequiredTitle')}
    message={t('appStatus.updateRequiredMessage', { version: data.minimumVersion })}
    actionLabel={data.storeUrl ? t('appStatus.updateNow') : t('common.retry')}
    onAction={handleRequiredUpdate}
  />;
  return <>{children}</>;
}

function StatusLoading() {
  return (
    <SafeAreaView style={styles.stateScreen}>
      <ActivityIndicator color={theme.colors.primary} size="large" />
    </SafeAreaView>
  );
}

function StatusScreen({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <SafeAreaView style={styles.stateScreen}>
      <View style={styles.stateCard}>
        <View style={styles.icon}>{icon}</View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {actionLabel && onAction ? <PrimaryButton title={actionLabel} onPress={onAction} /> : null}
        <View style={styles.versionRow}>
          <RefreshCw color={theme.colors.textMuted} size={13} />
          <Text style={styles.version}>{MOBILE_APP_VERSION}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

async function openStore(url: string | null) {
  if (url) await Linking.openURL(url);
}

const styles = StyleSheet.create({
  stateScreen: {
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: theme.sizes.contentPadding,
  },
  stateCard: {
    ...theme.shadows.card,
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    maxWidth: 440,
    padding: theme.spacing.xl,
    width: '100%',
  },
  icon: {
    alignItems: 'center',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radii.pill,
    height: 68,
    justifyContent: 'center',
    width: 68,
  },
  title: {
    ...typography.titleSmall,
    color: theme.colors.textStrong,
    marginTop: theme.spacing.lg,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  versionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.lg,
  },
  version: { ...typography.caption, color: theme.colors.textMuted },
});
