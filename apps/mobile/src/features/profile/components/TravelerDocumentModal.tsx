import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { TravelerResponseDto, TravelerDocumentResponseDto, CreateTravelerDocumentRequestDto } from '../../../shared/api/generated/v1/models';
import { ScreenHeader } from '../../../shared/ui';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../shared/theme/theme';
import { getApiErrorMessage } from '../../../shared/api/api-errors';
import { useCreateCustomerTravelerDocument, useCustomerTravelerDocument, useUpdateCustomerTravelerDocument } from '../model/useCustomerTravelers';
import { TravelerDocumentForm, type TravelerDocumentFormValues } from '../../../components/forms/TravelerDocumentForm';

type Props = { visible: boolean; traveler: TravelerResponseDto; document?: TravelerDocumentResponseDto; onClose: () => void; onSaved: () => void };

function dateString(value?: Date | null) { return value ? value.toISOString().slice(0, 10) : ''; }
function parseDate(value: string): Date | null { return value ? new Date(`${value}T00:00:00.000Z`) : null; }

export function TravelerDocumentModal({ visible, traveler, document, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const createDocument = useCreateCustomerTravelerDocument();
  const updateDocument = useUpdateCustomerTravelerDocument();
  const documentQuery = useCustomerTravelerDocument(visible ? document?.id : undefined);
  const currentDocument = documentQuery.data ?? document;
  const [form, setForm] = useState<TravelerDocumentFormValues>(emptyForm(traveler));
  const [error, setError] = useState('');
  const editing = Boolean(document);
  const loadingDocument = editing && documentQuery.isPending;
  useEffect(() => {
    if (!visible) return;
    setError('');
    setForm(currentDocument ? {
      type: currentDocument.type,
      number: currentDocument.maskedNumber,
      issuingCountryCode: currentDocument.issuingCountryCode,
      issuedAt: dateString(currentDocument.issuedAt),
      expiresAt: dateString(currentDocument.expiresAt),
      firstNameLatin: currentDocument.firstNameLatin,
      lastNameLatin: currentDocument.lastNameLatin,
    } : emptyForm(traveler));
  }, [visible, traveler, currentDocument]);
  const save = async () => {
    setError('');
    try {
      if (!form.issuingCountryCode.trim() || !form.firstNameLatin.trim() || !form.lastNameLatin.trim() || (!editing && !form.number.trim())) {
        setError(t('profile.documentSaveError'));
        return;
      }
      const dates = { issuedAt: parseDate(form.issuedAt), expiresAt: parseDate(form.expiresAt) };
      if (currentDocument) {
        await updateDocument.mutateAsync({ documentId: currentDocument.id, input: {
          type: form.type,
          ...(form.number.trim() && !form.number.includes('*') ? { number: form.number.trim() } : {}),
          issuingCountryCode: form.issuingCountryCode.trim().toUpperCase(), ...dates,
          firstNameLatin: form.firstNameLatin.trim().toUpperCase(), lastNameLatin: form.lastNameLatin.trim().toUpperCase(),
        } });
      } else {
        const input: CreateTravelerDocumentRequestDto = { ...form, number: form.number.trim(), issuingCountryCode: form.issuingCountryCode.trim().toUpperCase(), ...dates, firstNameLatin: form.firstNameLatin.trim().toUpperCase(), lastNameLatin: form.lastNameLatin.trim().toUpperCase() };
        await createDocument.mutateAsync({ travelerId: traveler.id, input });
      }
      onSaved();
    } catch (cause) { setError(getApiErrorMessage(cause, t('profile.documentSaveError'))); }
  };
  const saving = createDocument.isPending || updateDocument.isPending;
  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={visible}>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <ScreenHeader onBack={onClose} title={t(editing ? 'profile.editDocument' : 'profile.addDocument')} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <TravelerDocumentForm
              documentError={documentQuery.isError ? getApiErrorMessage(documentQuery.error, t('profile.documentSaveError')) : undefined}
              editing={editing}
              error={error}
              loading={loadingDocument}
              maskedNumber={currentDocument?.maskedNumber}
              onChange={setForm}
              onSave={save}
              saving={saving}
              value={form}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function emptyForm(traveler: TravelerResponseDto): TravelerDocumentFormValues { return { type: 'international_passport', number: '', issuingCountryCode: 'UZ', issuedAt: '', expiresAt: '', firstNameLatin: traveler.firstNameLatin ?? traveler.firstName, lastNameLatin: traveler.lastNameLatin ?? traveler.lastName }; }

const styles = StyleSheet.create({
  safe: {backgroundColor: theme.colors.background, flex: 1},
  flex: {flex: 1},
  content: {padding: theme.sizes.contentPadding},
});
