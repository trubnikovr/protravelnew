import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {theme} from '../../../shared/theme/theme';

export function TravelerCardSkeleton() {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.card}>
      <Animated.View style={{opacity}}>
        <View style={styles.name} />
        <SkeletonRow labelWidth="24%" valueWidth="32%" />
        <SkeletonRow labelWidth="34%" valueWidth="27%" />
        <SkeletonRow labelWidth="42%" valueWidth="25%" />
        <SkeletonRow labelWidth="20%" valueWidth="38%" />
        <SkeletonRow labelWidth="19%" valueWidth="48%" />
      </Animated.View>
    </View>
  );
}

function SkeletonRow({
  labelWidth,
  valueWidth,
}: {
  labelWidth: `${number}%`;
  valueWidth: `${number}%`;
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.line, {width: labelWidth}]} />
      <View style={[styles.line, styles.value, {width: valueWidth}]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  name: {
    backgroundColor: theme.colors.border,
    borderRadius: theme.radii.pill,
    height: 18,
    marginBottom: theme.spacing.md,
    width: '68%',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: theme.spacing.xs,
  },
  line: {
    backgroundColor: theme.colors.border,
    borderRadius: theme.radii.pill,
    height: 12,
  },
  value: {
    marginLeft: theme.spacing.sm,
  },
});
