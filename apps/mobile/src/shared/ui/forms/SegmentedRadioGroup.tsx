import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {theme, typography} from '../../theme/theme';

export type SegmentedRadioOption<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  label?: string;
  accessibilityLabel?: string;
  options: readonly SegmentedRadioOption<T>[];
  columns?: number;
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedRadioGroup<T extends string>({
  label,
  accessibilityLabel,
  options,
  columns,
  value,
  onChange,
}: Props<T>) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View accessibilityLabel={accessibilityLabel ?? label} accessibilityRole="radiogroup" style={styles.group}>
        {options.map((option, index) => {
          const selected = option.value === value;
          const columnCount = columns ?? options.length;
          const lastColumn = (index + 1) % columnCount === 0 || index === options.length - 1;
          const lastRow = index >= options.length - columnCount;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{selected}}
              key={option.value}
              onPress={() => onChange(option.value)}
              style={[
                styles.option,
                columns ? {flex: 0, width: `${100 / columns}%`} : null,
                columns ? styles.gridOption : null,
                !lastColumn && styles.verticalDivider,
                !lastRow && styles.horizontalDivider,
                selected && styles.selected,
              ]}>
              <Text style={[styles.optionLabel, selected && styles.selectedLabel]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.sm,
  },
  label: {
    ...typography.bodySemibold,
    marginBottom: theme.spacing.xs,
  },
  group: {
    borderColor: theme.colors.primary,
    borderRadius: theme.radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
  option: {
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  gridOption: {
    minHeight: 64,
  },
  verticalDivider: {
    borderRightColor: theme.colors.primary,
    borderRightWidth: 1,
  },
  horizontalDivider: {
    borderBottomColor: theme.colors.primary,
    borderBottomWidth: 1,
  },
  selected: {
    backgroundColor: theme.colors.primary,
  },
  optionLabel: {
    ...typography.bodySemibold,
    color: theme.colors.textStrong,
    textAlign: 'center',
  },
  selectedLabel: {
    color: theme.colors.white,
  },
});
