import {getApiErrorMessage} from '../../../shared/api/api-errors';
import React from 'react';
import {ActivityIndicator, Alert, ScrollView, StyleSheet, Text} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ProfileStackParamList} from '../../../app/navigation/types';
import {ScreenHeader} from '../../../shared/ui';
import {theme, typography} from '../../../shared/theme/theme';
import {
  useCustomerTravelers,
  useDeleteCustomerTravelerDocument,
} from '../model/useCustomerTravelers';
import {SwipeableDocumentCard} from '../components/SwipeableDocumentCard';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Documents'>;

export function DocumentsScreen({navigation}: Props) {
  const {t} = useTranslation();
  const travelers = useCustomerTravelers();
  const deleteDocument = useDeleteCustomerTravelerDocument();
  const documents = travelers.data?.flatMap(traveler =>
    traveler.documents.map(document => ({
      document,
      traveler,
    })),
  ) ?? [];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScreenHeader onBack={navigation.goBack} title={t('profile.documents')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {travelers.isPending ? <ActivityIndicator color={theme.colors.primary} /> : null}
        {travelers.isError ? (
          <Text style={styles.state}>
            {getApiErrorMessage(travelers.error, t('profile.documentsError'))}
          </Text>
        ) : null}
        {!travelers.isPending && !travelers.isError && documents.length === 0 ? (
          <Text style={styles.state}>{t('profile.documentsEmpty')}</Text>
        ) : null}
        {documents.map(({document, traveler}) => {
          const travelerName = [traveler.lastName, traveler.firstName, traveler.middleName]
            .filter(Boolean)
            .join(' ');

          return (
            <SwipeableDocumentCard
              document={document}
              key={`${traveler.id}-${document.id}`}
              onPress={() => navigation.navigate('TravelerDetails', {
                travelerId: traveler.id,
                documentId: document.id,
              })}
              onSwipeDelete={() => Alert.alert(
                t('profile.deleteDocument'),
                `${document.maskedNumber} · ${travelerName}`,
                [
                  {text: t('common.cancel'), style: 'cancel'},
                  {text: t('common.delete'), style: 'destructive', onPress: () => deleteDocument.mutate({documentId: document.id})},
                ],
              )}
              travelerName={travelerName}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {backgroundColor: theme.colors.background, flex: 1},
  content: {padding: theme.sizes.contentPadding},
  state: {...typography.body, color: theme.colors.textSecondary, textAlign: 'center'},
});
