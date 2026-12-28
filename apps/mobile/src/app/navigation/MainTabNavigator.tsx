import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SystemMessagesBanner } from '../../features/system-messages';
import { ConnectionBanner } from '../../shared/ui/ConnectionBanner';
import { BottomTabBar, createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { useNewsUnreadStatus } from '../../features/news';
import { theme, typography } from '../../shared/theme/theme';
import {
  NewsTabIcon,
  FlightsTabIcon,
  HomeTabIcon,
  ProfileTabIcon,
  ToursTabIcon,
} from '../../shared/ui';
import { HomeNavigator } from './tabs/home/HomeNavigator';
import { NewsNavigator } from './tabs/news/NewsNavigator';
import { ProfileNavigator } from './tabs/profile/ProfileNavigator';
import { FlightsNavigator } from './tabs/flights/FlightsNavigator';
import { ToursNavigator } from './tabs/tours/ToursNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabBar(props: BottomTabBarProps) {
  return (
    <View>
      <ConnectionBanner />
      <BottomTabBar {...props} />
    </View>
  );
}

export function MainTabNavigator() {
  const { t } = useTranslation();
  const { hasUnread, unreadCount, systemMessages } = useNewsUnreadStatus();

  return (
    <View style={styles.container}>
    {(systemMessages?.length ?? 0) > 0 && (
      <SafeAreaView edges={['top']}>
        <SystemMessagesBanner messages={systemMessages} />
      </SafeAreaView>
    )}
    <Tab.Navigator
      tabBar={MainTabBar}
      screenOptions={{
        animation: 'shift',
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarLabelStyle: {
          ...typography.caption,
          marginTop: theme.spacing.xxs,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: theme.sizes.tabBarHeight,
          paddingBottom: theme.spacing.xs,
          paddingTop: theme.spacing.xs,
        },
      }}
    >
      <Tab.Screen
        component={HomeNavigator}
        name="Home"
        options={{
          tabBarIcon: HomeTabIcon,
          tabBarLabel: t('tabs.home'),
        }}
      />
      <Tab.Screen
        component={NewsNavigator}
        name="News"
        options={{
          tabBarBadge: hasUnread ? unreadCount : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.danger },
          tabBarIcon: NewsTabIcon,
          tabBarLabel: t('tabs.news'),
        }}
      />
      <Tab.Screen
        component={FlightsNavigator}
        name="Flights"
        options={{
          tabBarIcon: FlightsTabIcon,
          tabBarLabel: t('tabs.flights'),
        }}
      />
      <Tab.Screen
        component={ToursNavigator}
        name="Tours"
        options={{
          tabBarIcon: ToursTabIcon,
          tabBarLabel: t('tabs.tours'),
        }}
      />
      <Tab.Screen
        component={ProfileNavigator}
        name="Profile"
        options={{
          tabBarIcon: ProfileTabIcon,
          tabBarLabel: t('tabs.profile'),
        }}
      />
    </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1 } });
