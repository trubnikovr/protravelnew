import React, {useMemo, useRef} from 'react';
import {Animated, PanResponder, Pressable, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {TravelerDocumentResponseDto} from '../../../shared/api/generated/v1/models';
import {theme, typography} from '../../../shared/theme/theme';

export function SwipeableDocumentCard({
  document,
  travelerName,
  onPress,
  onSwipeDelete,
}: {
  document: TravelerDocumentResponseDto;
  travelerName?: string;
  onPress: () => void;
  onSwipeDelete: () => void;
}) {
  const {t} = useTranslation();
  const translateX = useRef(new Animated.Value(0)).current;
  const callbacks = useRef({onSwipeDelete});
  callbacks.current = {onSwipeDelete};
  const panResponder = useMemo(
    () => PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        gesture.dx < -18 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_event, gesture) =>
        translateX.setValue(Math.max(-112, Math.min(0, gesture.dx))),
      onPanResponderRelease: (_event, gesture) => {
        Animated.spring(translateX, {toValue: 0, useNativeDriver: true}).start();
        if (gesture.dx <= -88) callbacks.current.onSwipeDelete();
      },
      onPanResponderTerminate: () =>
        Animated.spring(translateX, {toValue: 0, useNativeDriver: true}).start(),
    }),
    [translateX],
  );

  return (
    <View style={styles.swipeContainer}>
      <View pointerEvents="none" style={styles.deleteUnderlay}>
        <Text style={styles.deleteLabel}>{t('common.delete')}</Text>
      </View>
      <Animated.View {...panResponder.panHandlers} style={{transform: [{translateX}]}}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('profile.editDocument')}: ${t(`profile.documentTypes.${document.type}`)}`}
          onPress={onPress}
          style={styles.card}>
          <View style={styles.info}>
            <Text style={styles.documentType}>
              {t(`profile.documentTypes.${document.type}`)}
            </Text>
            <Text style={styles.documentNumber}>
              {document.maskedNumber}{document.issuingCountryCode ? ` · ${document.issuingCountryCode}` : ''}
            </Text>
            {travelerName ? <Text style={styles.travelerName}>{travelerName}</Text> : null}
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.sm,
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
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    flexDirection: 'row',
    padding: theme.spacing.md,
  },
  info: {flex: 1, gap: theme.spacing.xxs},
  documentType: {...typography.bodySemibold},
  documentNumber: {...typography.bodySmall},
  travelerName: {...typography.caption, color: theme.colors.textMuted},
});
