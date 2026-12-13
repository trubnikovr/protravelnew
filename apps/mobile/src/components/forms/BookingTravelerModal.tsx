import React, {useEffect, useState} from 'react';
import {KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text} from 'react-native';
import {useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {TravelerDocumentResponseDto, TravelerResponseDto} from '../../shared/api/generated/v1/models';
import {getApiErrorMessage} from '../../shared/api/api-errors';
import {PrimaryButton, ScreenHeader} from '../../shared/ui';
import {theme, typography} from '../../shared/theme/theme';
import {addTravelerDocumentWithDetails, createTravelerWithDocument, customerTravelersQueryKey, updateTravelerWithDocument} from '../../features/profile';
import {TravelerForm, type TravelerFormValues} from './TravelerForm';
import {TravelerDocumentForm, type TravelerDocumentFormValues} from './TravelerDocumentForm';

type Props = {
  visible: boolean;
  travelers: TravelerResponseDto[];
  traveler?: TravelerResponseDto;
  editingDocument?: TravelerDocumentResponseDto;
  onClose: () => void;
  onSaved: () => void;
  flight?: boolean;
};

const dateString = (date?: Date | null) => date ? date.toISOString().slice(0, 10) : '';
const asDate = (date: string) => date ? new Date(`${date}T00:00:00.000Z`) : null;
const emptyTraveler: TravelerFormValues = {firstName: '', lastName: '', middleName: '', gender: 'male', birthDate: '', phone: '', email: ''};
const emptyDocument: TravelerDocumentFormValues = {type: 'passport', number: '', issuingCountryCode: 'UZ', issuedAt: '', expiresAt: '', firstNameLatin: '', lastNameLatin: ''};

export function BookingTravelerModal({visible, travelers, traveler, editingDocument, onClose, onSaved, flight = false}: Props) {
  const {t} = useTranslation();
  const queryClient = useQueryClient();
  const [person, setPerson] = useState<TravelerFormValues>(emptyTraveler);
  const [document, setDocument] = useState<TravelerDocumentFormValues>(emptyDocument);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!visible) return;
    setError('');
    setPerson(traveler ? {firstName: traveler.firstName, lastName: traveler.lastName, middleName: traveler.middleName ?? '', gender: traveler.gender, birthDate: dateString(traveler.birthDate), phone: traveler.phone ?? '', email: traveler.email ?? ''} : emptyTraveler);
    setDocument(editingDocument ? {type: editingDocument.type, number: editingDocument.maskedNumber, issuingCountryCode: editingDocument.issuingCountryCode, issuedAt: dateString(editingDocument.issuedAt), expiresAt: dateString(editingDocument.expiresAt), firstNameLatin: editingDocument.firstNameLatin, lastNameLatin: editingDocument.lastNameLatin} : {...emptyDocument, firstNameLatin: traveler?.firstNameLatin ?? '', lastNameLatin: traveler?.lastNameLatin ?? ''});
  }, [visible, traveler, editingDocument]);

  const save = async () => {
    setError('');
    const number = document.number.trim();
    if (!person.firstName.trim() || !person.lastName.trim() || !document.issuingCountryCode || !document.firstNameLatin.trim() || !document.lastNameLatin.trim() || (!editingDocument && !number)) {
      setError(t('profile.documentSaveError'));
      return;
    }
    if (editingDocument && editingDocument.type !== document.type && (!number || number.includes('*'))) {
      setError(t('search.booking.documentNumberRequired'));
      return;
    }
    if (flight && (!person.birthDate || !/^[A-Za-z][A-Za-z '-]*$/.test(document.firstNameLatin.trim()) || !/^[A-Za-z][A-Za-z '-]*$/.test(document.lastNameLatin.trim()))) {
      setError(t('search.booking.documentDetailsRequired'));
      return;
    }
    if (flight && (document.type === 'national_passport' || document.type === 'international_passport')) {
      const length = document.type === 'national_passport' ? 10 : 9;
      if (document.issuingCountryCode !== 'RU' || (number && !number.includes('*') && !new RegExp(`^\\d{${length}}$`).test(number))) {
        setError(t('search.booking.russianPassportNumber', {length}));
        return;
      }
    }
    setSaving(true);
    try {
      const travelerInput = {relationship: traveler?.relationship ?? (travelers.some(item => item.relationship === 'self') ? 'other' as const : 'self' as const), firstName: person.firstName.trim(), lastName: person.lastName.trim(), middleName: person.middleName.trim() || null, gender: person.gender, birthDate: asDate(person.birthDate), phone: person.phone.trim() || null, email: person.email.trim() || null};
      const documentInput = {type: document.type, number, issuingCountryCode: document.issuingCountryCode, issuedAt: asDate(document.issuedAt), expiresAt: asDate(document.expiresAt), firstNameLatin: document.firstNameLatin.trim().toUpperCase(), lastNameLatin: document.lastNameLatin.trim().toUpperCase()};
      if (traveler && editingDocument) {
        const {number: documentNumber, ...rest} = documentInput;
        await updateTravelerWithDocument(traveler.id, editingDocument.id, {traveler: travelerInput, document: {...rest, ...(documentNumber && !documentNumber.includes('*') ? {number: documentNumber} : {})}});
      } else if (traveler) {
        await addTravelerDocumentWithDetails(traveler.id, {traveler: travelerInput, document: documentInput});
      } else {
        await createTravelerWithDocument({traveler: travelerInput, document: documentInput});
      }
      await queryClient.invalidateQueries({queryKey: customerTravelersQueryKey});
      onSaved();
    } catch (cause) {
      setError(getApiErrorMessage(cause, t('profile.documentSaveError')));
    } finally { setSaving(false); }
  };

  return <Modal animationType="slide" onRequestClose={onClose} visible={visible}>
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <ScreenHeader onBack={onClose} title={t(traveler ? 'search.booking.editPassenger' : 'search.booking.passengerData')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TravelerForm value={person} onChange={setPerson} />
          <Text style={styles.title}>{t('profile.documents')}</Text>
          <TravelerDocumentForm value={document} onChange={setDocument} editing={Boolean(editingDocument)} maskedNumber={editingDocument?.maskedNumber} loading={false} saving={saving} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton loading={saving} onPress={save} title={t('common.save')} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  safe: {backgroundColor: theme.colors.background, flex: 1},
  flex: {flex: 1},
  content: {padding: theme.sizes.contentPadding, gap: theme.spacing.md},
  title: {...typography.sectionTitle},
  error: {...typography.bodySmall, color: theme.colors.danger},
});
