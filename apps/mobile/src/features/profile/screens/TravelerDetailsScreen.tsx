import { getApiErrorMessage } from '../../../shared/api/api-errors';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ProfileStackParamList } from '../../../app/navigation/types';
import { ScreenHeader } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import {
  useCustomerTraveler,
  useDeleteCustomerTraveler,
  useDeleteCustomerTravelerDocument,
  useUpdateCustomerTraveler,
} from '../model/useCustomerTravelers';
import { TravelerDocumentModal } from '../components/TravelerDocumentModal';
import { SwipeableDocumentCard } from '../components/SwipeableDocumentCard';
import { TravelerForm, type TravelerFormValues } from '../../../components/forms/TravelerForm';

type Props = NativeStackScreenProps<ProfileStackParamList, 'TravelerDetails'>;
export function TravelerDetailsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const travelerQuery = useCustomerTraveler(route.params.travelerId);
  const traveler = travelerQuery.data;
  const updateTraveler = useUpdateCustomerTraveler();
  const deleteTraveler = useDeleteCustomerTraveler();
  const deleteDocument = useDeleteCustomerTravelerDocument();
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [form, setForm] = useState<TravelerFormValues | null>(null);
  const [formTravelerId, setFormTravelerId] = useState<string | null>(null);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!traveler || formTravelerId === traveler.id) return;
    setForm({
      firstName: traveler.firstName,
      lastName: traveler.lastName,
      middleName: traveler.middleName ?? '',
      gender: traveler.gender,
      birthDate: traveler.birthDate?.toISOString().slice(0, 10) ?? '',
      phone: traveler.phone ?? '',
      email: traveler.email ?? '',
    });
    setFormTravelerId(traveler.id);
    setError('');
    setEditingDocumentId(null);
    setDocumentModalVisible(false);
  }, [traveler, formTravelerId]);

  React.useEffect(() => {
    const documentId = route.params.documentId;
    if (!traveler || !documentId) return;
    if (!traveler.documents.some(document => document.id === documentId)) return;

    setEditingDocumentId(documentId);
    setDocumentModalVisible(true);
    navigation.setParams({documentId: undefined});
  }, [navigation, route.params.documentId, traveler]);

  const saveTraveler = async () => {
    if (!traveler || !form) return;
    setError('');
    try {
      await updateTraveler.mutateAsync({
        travelerId: traveler.id,
        input: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          middleName: form.middleName.trim() || null,
          gender: form.gender,
          birthDate: form.birthDate ? new Date(`${form.birthDate}T00:00:00.000Z`) : null,
          phone: form.phone.trim() || null,
          email: form.email.trim() || null,
        },
      });
      navigation.goBack();
    } catch (cause) {
      setError(getApiErrorMessage(cause, t('profile.travelerSaveError')));
    }
  };

  const closeDocumentModal = () => { setDocumentModalVisible(false); setEditingDocumentId(null); };
  const saveDocumentDone = () => { closeDocumentModal(); navigation.goBack(); };

  const confirmDeleteTraveler = () => Alert.alert(
    t('profile.deleteTravelerTitle'),
    t('profile.deleteTravelerText'),
    [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteTraveler.mutate(traveler!.id, { onSuccess: () => navigation.goBack() }) },
    ],
  );

  if (travelerQuery.isPending || !traveler || !form || formTravelerId !== traveler.id) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScreenHeader onBack={navigation.goBack} title={t('profile.personal')} />
        <Text style={styles.state}>
          {travelerQuery.isError
            ? getApiErrorMessage(travelerQuery.error, t('profile.travelersError'))
            : travelerQuery.isPending
              ? t('common.loading')
              : t('profile.travelerNotFound')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScreenHeader
        onBack={navigation.goBack}
        right={(
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('profile.deleteTraveler')}
            accessibilityState={{disabled: deleteTraveler.isPending}}
            disabled={deleteTraveler.isPending}
            hitSlop={theme.spacing.sm}
            onPress={confirmDeleteTraveler}>
            <Trash2 color={theme.colors.dangerMuted} size={21} />
          </Pressable>
        )}
        title={t('profile.travelerDetails')}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TravelerForm value={form} onChange={setForm} onSave={saveTraveler} saving={updateTraveler.isPending} />

        <Text style={styles.sectionTitle}>{t('profile.documents')}</Text>
        {traveler.documents.map(item => (
          <SwipeableDocumentCard
            document={item}
            key={item.id}
            onPress={() => {
              setEditingDocumentId(item.id);
              setDocumentModalVisible(true);
            }}
            onSwipeDelete={() => Alert.alert(
              t('profile.deleteDocument'),
              item.maskedNumber,
              [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('common.delete'), style: 'destructive', onPress: () => deleteDocument.mutate({ documentId: item.id }) },
              ],
            )}
          />
        ))}
        <Pressable onPress={() => { setEditingDocumentId(null); setDocumentModalVisible(true); }} style={styles.addDocumentButton}>
          <Plus color={theme.colors.primary} size={19} />
          <Text style={styles.addDocumentText}>{t('profile.addDocument')}</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <TravelerDocumentModal
        document={traveler.documents.find(item => item.id === editingDocumentId)}
        onClose={closeDocumentModal}
        onSaved={saveDocumentDone}
        traveler={traveler}
        visible={documentModalVisible}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: theme.colors.background, flex: 1 },
  content: { padding: theme.sizes.contentPadding, gap: theme.spacing.md },
  sectionTitle: { ...typography.sectionTitle },
  addDocumentButton: { alignItems: 'center', backgroundColor: theme.colors.surface, borderColor: theme.colors.primarySoft, borderRadius: theme.radii.md, borderWidth: 1, flexDirection: 'row', gap: theme.spacing.xs, justifyContent: 'center', minHeight: theme.sizes.buttonHeight },
  addDocumentText: { ...typography.bodySemibold, color: theme.colors.primary },
  state: { ...typography.body, color: theme.colors.textSecondary, margin: theme.spacing.xl, textAlign: 'center' },
  error: { ...typography.bodySmall, color: theme.colors.danger },
});
