import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {CircleAlert, Info, TriangleAlert} from 'lucide-react-native';
import {theme, typography} from '../../../shared/theme/theme';
import type {SystemMessageResponseDto} from '../../../shared/api/generated/v1';

type BannerMessage = Pick<SystemMessageResponseDto, 'id' | 'text' | 'type'>;

export function SystemMessagesBanner({
  messages,
}: {
  messages: BannerMessage[];
}) {
  if (messages.length === 0) return null;

  return (
    <View style={styles.list}>
      {messages.map(message => (
        <MessageBanner key={message.id} message={message} />
      ))}
    </View>
  );
}

function MessageBanner({message}: {message: BannerMessage}) {
  const error = message.type === 'error' || message.type === 'alert';
  const warning = message.type === 'warning';
  const Icon = error ? CircleAlert : warning ? TriangleAlert : Info;
  return (
    <View style={[styles.banner, error ? styles.error : warning ? styles.warning : styles.info]}>
      <Icon
        color={error ? theme.colors.danger : warning ? theme.colors.warning : theme.colors.primaryDark}
        size={20}
      />
      <Text style={[styles.text, error ? styles.errorText : warning ? styles.warningText : styles.infoText]}>
        {message.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: theme.spacing.xs,
    paddingHorizontal: theme.sizes.contentPadding,
    paddingBottom: theme.spacing.xs,
  },
  banner: {
    alignItems: 'center',
    borderRadius: theme.radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  info: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primaryMuted,
  },
  error: {
    backgroundColor: theme.colors.dangerSoft,
    borderColor: theme.colors.danger,
  },
  warning: {
    backgroundColor: theme.colors.warningSoft,
    borderColor: theme.colors.warning,
  },
  text: {
    ...typography.bodySmall,
    flex: 1,
    marginLeft: theme.spacing.xs,
  },
  infoText: {
    color: theme.colors.primaryDark,
  },
  errorText: {
    color: theme.colors.danger,
  },
  warningText: {
    color: theme.colors.textStrong,
  },
});
