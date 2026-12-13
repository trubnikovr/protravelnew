import { getApiErrorMessage } from '../../../shared/api/api-errors';
import React from 'react';
import {
  ImageBackground,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Plane, ShieldCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NewsStackParamList } from '../../../app/navigation/types';
import { PrimaryButton, ScreenHeader, SkeletonBlock, TravelStateCard } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import { useNews } from '../model/useNews';
import type { NewsArticle, NewsCategory } from '../api/news.api';
import { useRefreshOnFocus } from '../../../shared/hooks/useRefreshOnFocus';
import { formatNewsDate } from '../lib/formatNewsDate';

type Props = NativeStackScreenProps<NewsStackParamList, 'NewsFeed'>;

export function NewsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { articles, error, errorCause, loading, markRead, refresh, hasMore, loadingMore, loadMoreError, loadMore } = useNews();
  useRefreshOnFocus(refresh);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ImageBackground
        imageStyle={styles.backgroundImage}
        source={require('../../../shared/assets/images/news-background-v2.png')}
        style={styles.background}
      />
      <ScreenHeader title={t('news.title')} />
      <ScrollView
        contentContainerStyle={[styles.content, error && !articles.length ? styles.errorContent : undefined]}
        refreshControl={
          <RefreshControl
            refreshing={loading && articles.length > 0}
            onRefresh={refresh}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && !articles.length ? <NewsFeedSkeleton /> : null}
        {error && articles.length === 0 && !loading ? (
          <TravelStateCard
            title={t('news.loadError')}
            message={getApiErrorMessage(errorCause, t('common.connectionUnavailable'))}
            actionLabel={t('common.retry')}
            onAction={refresh}
          />
        ) : null}
        {!loading && !error && articles.length === 0 ? (
          <Text style={styles.stateText}>{t('news.empty')}</Text>
        ) : null}
        {articles.map(article => (
          <NotificationCard
            article={article}
            key={article.id}
            onPress={() => {
              if (!article.isRead) markRead(article.id);
              navigation.navigate('NewsDetails', {
                id: article.id,
                title: article.title,
                content: article.content,
                category: article.category,
                publishedAt: article.publishedAt,
              });
            }}
          />
        ))}
        {hasMore ? (
          <PrimaryButton
            title={t(loadMoreError ? 'news.retryMore' : 'news.loadMore')}
            loading={loadingMore}
            onPress={loadMore}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function NewsFeedSkeleton() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} style={styles.card}>
          <SkeletonBlock style={styles.skeletonIcon} />
          <View style={styles.cardBody}>
            <View style={styles.cardTop}>
              <SkeletonBlock style={styles.skeletonTitle} />
              <SkeletonBlock style={styles.skeletonDot} />
            </View>
            <SkeletonBlock style={styles.skeletonLine} />
            <SkeletonBlock style={styles.skeletonShortLine} />
            <SkeletonBlock style={styles.skeletonDate} />
          </View>
        </View>
      ))}
    </View>
  );
}

function NotificationCard({
  article,
  onPress,
}: {
  article: NewsArticle;
  onPress: () => void;
}) {
  const icon = newsIcon(article.category);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.icon}>{icon}</View>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle}>{article.title}</Text>
          <View
            style={[
              styles.readStateDot,
              article.isRead ? styles.readDot : styles.unreadDot,
            ]}
          />
        </View>
        <Text style={styles.cardText}>{article.summary}</Text>
        <Text style={styles.time}>{formatNewsDate(article.publishedAt)}</Text>
      </View>
    </Pressable>
  );
}

function newsIcon(category: NewsCategory): React.ReactNode {
  return category === 'security' ? (
    <ShieldCheck color={theme.colors.success} size={23} />
  ) : (
    <Plane color={theme.colors.primary} size={23} />
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFill,
  },
  backgroundImage: {
    resizeMode: 'cover',
    opacity: 0.72,
  },
  content: {
    padding: theme.sizes.contentPadding,
  },
  card: {
    ...theme.shadows.card,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radii.pill,
    height: 44,
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
    width: 44,
  },
  cardBody: {
    flex: 1,
  },
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.bodySemibold,
    flex: 1,
  },
  time: {
    ...typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  cardText: {
    ...typography.bodySmall,
    marginTop: theme.spacing.xs,
  },
  readStateDot: {
    borderRadius: theme.radii.pill,
    height: 8,
    marginLeft: theme.spacing.xs,
    marginTop: theme.spacing.xxs,
    width: 8,
  },
  readDot: {
    backgroundColor: theme.colors.tabInactive,
  },
  unreadDot: {
    backgroundColor: theme.colors.primary,
  },
  skeletonIcon: {
    borderRadius: theme.radii.pill,
    height: 44,
    marginRight: theme.spacing.sm,
    width: 44,
  },
  skeletonTitle: { height: 18, width: '72%' },
  skeletonDot: {
    borderRadius: theme.radii.pill,
    height: 8,
    width: 8,
  },
  skeletonLine: {
    height: 14,
    marginTop: theme.spacing.sm,
    width: '100%',
  },
  skeletonShortLine: {
    height: 14,
    marginTop: theme.spacing.xs,
    width: '62%',
  },
  skeletonDate: {
    height: 12,
    marginTop: theme.spacing.md,
    width: '28%',
  },
  errorContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  stateText: {
    ...typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
