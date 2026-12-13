import React, {useMemo, useRef} from 'react';
import {Animated, PanResponder, Pressable, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {theme, typography} from '../../../shared/theme/theme';
import type {CustomerTraveler} from '../api/travelers.api';

export function TravelerCard({
  traveler,
  onPress,
  onSwipeDelete,
}: {
  traveler: CustomerTraveler;
  onPress: () => void;
  onSwipeDelete: () => void;
}) {
  const {t} = useTranslation();
  const document = traveler.documents[0];
  const translateX = useRef(new Animated.Value(0)).current;
  const callbacks = useRef({onSwipeDelete});
  callbacks.current = {onSwipeDelete};
  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) =>
      Math.abs(gesture.dx) > 18 && Math.abs(gesture.dx) > Math.abs(gesture.dy) && gesture.dx < 0,
    onPanResponderMove: (_event, gesture) => translateX.setValue(Math.max(-112, Math.min(0, gesture.dx))),
    onPanResponderRelease: (_event, gesture) => {
      Animated.spring(translateX, {toValue: 0, useNativeDriver: true}).start();
      if (gesture.dx <= -88) callbacks.current.onSwipeDelete();
    },
    onPanResponderTerminate: () => Animated.spring(translateX, {toValue: 0, useNativeDriver: true}).start(),
  }), [translateX]);

  return (
    <View style={styles.swipeContainer}>
      <View pointerEvents="none" style={styles.deleteUnderlay}>
        <Text style={styles.deleteLabel}>{t('common.delete')}</Text>
      </View>
      <Animated.View {...panResponder.panHandlers} style={{transform: [{translateX}]}}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('profile.editTraveler')} onPress={onPress} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.name}>
              {[traveler.lastName, traveler.firstName, traveler.middleName]
                .filter(Boolean)
                .join(' ')}
            </Text>
          </View>
          <Detail label={t('profile.gender')} value={t(`common.${traveler.gender}`)} />
          <Detail
            label={t('common.birthDate')}
            value={
              traveler.birthDate
                ? traveler.birthDate.toLocaleDateString('ru-RU')
                : '—'
            }
          />
          <Detail
            label={t('common.documentNumber')}
            value={document?.maskedNumber ?? '—'}
          />
          <Detail label={t('common.phone')} value={traveler.phone ?? '—'} />
          <Detail label={t('common.email')} value={traveler.email ?? '—'} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Detail({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  deleteUnderlay: {
    alignItems: 'flex-end',
    backgroundColor: theme.colors.dangerSoft,
    bottom: 0,
    justifyContent: 'center',
    paddingRight: theme.spacing.lg,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  deleteLabel: {...typography.bodySemibold, color: theme.colors.dangerMuted},
  card: {
    ...theme.shadows.card,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  name: {...typography.bodySemibold, flex: 1},
  detail: {flexDirection: 'row', marginBottom: theme.spacing.xxs},
  detailLabel: {
    ...typography.bodySmall,
    color: theme.colors.textStrong,
    fontWeight: theme.fonts.weights.semibold,
  },
  detailValue: {...typography.bodySmall, flex: 1, marginLeft: theme.spacing.xs},
});
