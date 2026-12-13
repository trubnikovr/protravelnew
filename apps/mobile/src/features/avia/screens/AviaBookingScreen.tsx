import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AviaStackParamList } from '../../../app/navigation/types';
import type { MainTabParamList } from '../../../app/navigation/types';
import { PrimaryButton, ScreenHeader } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import { useCustomerProfile, useCustomerTravelers } from '../../profile';
import { useCreateAndBookFlightOrder } from '../model/useAviaOrders';
import { BookingTravelerModal } from '../../../components/forms/BookingTravelerModal';
import { AviaContactEmailModal } from '../components/AviaContactEmailModal';
import { flightOfferRemainingSeconds, useFlightOfferExpiry } from '../model/useFlightOfferExpiry';
import { ApiRequestError, getApiErrorMessage } from '../../../shared/api/api-errors';

type Props = NativeStackScreenProps<AviaStackParamList, 'AviaBooking'>;
const passportTypes = new Set(['national_passport', 'international_passport', 'passport', 'birth_certificate']);

export function AviaBookingScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const travelers = useCustomerTravelers();
  const profile = useCustomerProfile();
  const booking = useCreateAndBookFlightOrder();
  const expiry = useFlightOfferExpiry(route.params.expiresAt);
  const offerExpired = (!booking.isPending && expiry.expired) || booking.error instanceof ApiRequestError &&
    ['OFFER_EXPIRED', 'FLIGHT_OFFER_NOT_FOUND', 'FLIGHT_OFFER_UNAVAILABLE', 'PRICE_CHANGED'].includes(booking.error.code ?? '');
  const [selectedDocumentByTraveler, setSelectedDocumentByTraveler] = useState<Record<string, string>>({});
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [editingTravelerId, setEditingTravelerId] = useState<string | null>(null);
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const didRedirectAfterBooking = useRef(false);
  const requiredCount = Object.values(route.params.passengers).reduce(
    (sum, count) => sum + count,
    0,
  );

  useEffect(() => {
    if (!booking.data || didRedirectAfterBooking.current) return;
    didRedirectAfterBooking.current = true;
    navigation.popToTop();
    navigation.getParent<BottomTabNavigationProp<MainTabParamList>>()?.navigate('Profile', {
      screen: 'FlightBookingDetails',
      params: { orderId: booking.data.id, afterBooking: true },
    });
  }, [booking.data, navigation]);

  const passportTravelers = useMemo(
    () => (travelers.data ?? []).filter(item => item.documents.some(doc => passportTypes.has(doc.type))),
    [travelers.data],
  );
  const passportDocuments = useMemo(
    () => passportTravelers.flatMap(traveler =>
      traveler.documents
        .filter(document => passportTypes.has(document.type))
        .map(document => ({traveler, document})),
    ),
    [passportTravelers],
  );

  React.useEffect(() => {
    if (!travelers.data) return;
    setSelectedDocumentByTraveler(current => {
      const next = { ...current };
      for (const traveler of travelers.data) {
        if (next[traveler.id] && traveler.documents.some(doc => doc.id === next[traveler.id] && passportTypes.has(doc.type))) continue;
        const firstPassport = traveler.documents.find(doc => passportTypes.has(doc.type));
        if (firstPassport) next[traveler.id] = firstPassport.id;
      }
      return next;
    });
  }, [travelers.data]);

  if (travelers.isPending || profile.isPending) {
    return <State loading onBack={navigation.goBack} />;
  }
  if (travelers.isError || profile.isError || !profile.data) {
    return <State error={travelers.error ?? profile.error} onBack={navigation.goBack} />;
  }
  if (booking.data) return <State loading onBack={() => navigation.popToTop()} />;

  const toggleDocument = (travelerId: string, documentId: string) => {
    setSelectedDocumentByTraveler(current => {
      const next = { ...current };
      if (next[travelerId] === documentId) delete next[travelerId];
      else if (next[travelerId] || Object.keys(next).length < requiredCount) {
        next[travelerId] = documentId;
      } else {
        const lastSelectedTraveler = Object.keys(next).at(-1);
        if (lastSelectedTraveler) delete next[lastSelectedTraveler];
        next[travelerId] = documentId;
      }
      return next;
    });
  };
  const selectedPassengers = passportTravelers.filter(item =>
    item.documents.some(doc => doc.id === selectedDocumentByTraveler[item.id]),
  );
  const canSubmit = selectedPassengers.length === requiredCount && Boolean(profile.data.email && profile.data.phone);

  const openDocumentModal = () => {
    setDocumentModalVisible(true);
  };
  const submit = async () => {
    if (!canSubmit || flightOfferRemainingSeconds(route.params.expiresAt) === 0) return;
    const passengerTypes = [
      ...Array(route.params.passengers.adults).fill('adult' as const),
      ...Array(route.params.passengers.children).fill('child' as const),
      ...Array(route.params.passengers.infants).fill('infant' as const),
    ];
    const request = {
      offerId: route.params.offerId,
      travelers: selectedPassengers.map((traveler, index) => ({
        travelerId: traveler.id,
        documentId: selectedDocumentByTraveler[traveler.id]!,
        passengerType: passengerTypes[index]!,
      })),
    };
    if (__DEV__) console.info('[Booking] POST /me/flights/orders', {
      offerId: request.offerId,
      passengers: request.travelers.map(item => ({
        travelerId: `${item.travelerId.slice(0, 8)}…`,
        documentId: `${item.documentId.slice(0, 8)}…`,
        passengerType: item.passengerType,
      })),
    });
    await booking.mutateAsync(request).catch(() => undefined);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScreenHeader onBack={offerExpired ? () => navigation.popToTop() : navigation.goBack} title={t('search.booking.title')} />
      <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>{t('search.booking.chooseDocuments')}</Text>
            {passportDocuments.map(({traveler, document}) => {
              const checked = selectedDocumentByTraveler[traveler.id] === document.id;
              return (
                <View key={document.id} style={[styles.documentOption, checked && styles.optionSelected]}>
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{checked}}
                    onPress={() => toggleDocument(traveler.id, document.id)}
                    style={styles.documentSelect}
                  >
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>{t(`profile.documentTypes.${document.type}`)}</Text>
                      <Text style={styles.ownerName}>{traveler.lastName} {traveler.firstName}</Text>
                      <Text style={styles.muted}>{document.maskedNumber} · {document.issuingCountryCode}</Text>
                    </View>
                    {checked ? <Check color={theme.colors.primary} size={21} /> : null}
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => {
                    setEditingTravelerId(traveler.id);
                    setEditingDocumentId(document.id);
                    setDocumentModalVisible(true);
                  }} style={styles.editDocumentButton}>
                    <Text style={styles.actionText}>{t('search.booking.editPassenger')}</Text>
                  </Pressable>
                </View>
              );
            })}
            {travelers.data.filter(traveler => !traveler.documents.some(document => passportTypes.has(document.type))).map(traveler => (
              <View key={traveler.id} style={styles.missingDocumentOption}>
                <Text style={styles.ownerName}>{traveler.lastName} {traveler.firstName}</Text>
                <Text style={styles.muted}>{t('search.booking.noPassportForTraveler')}</Text>
                <Pressable accessibilityRole="button" onPress={() => {
                  setEditingTravelerId(traveler.id);
                  setEditingDocumentId(null);
                  setDocumentModalVisible(true);
                }}>
                  <Text style={styles.actionText}>{t('profile.addDocument')}</Text>
                </Pressable>
              </View>
            ))}
            <Pressable onPress={openDocumentModal} style={styles.addAction}>
              <Text style={styles.actionText}>{t('search.booking.addTravelerAndPassport')}</Text>
            </Pressable>
            {travelers.data.length === 0 ? <Text style={styles.muted}>{t('search.booking.noTravelers')}</Text> : null}
            <Text style={styles.muted}>{t('search.booking.passengersSelected', { selected: selectedPassengers.length, required: requiredCount })}</Text>
            <View style={styles.contactCard}>
              <Text style={styles.sectionTitle}>{t('search.booking.contact')}</Text>
              <Text style={styles.muted}>{t('search.booking.phoneLabel')}: {profile.data.phone ?? t('search.booking.phoneRequired')}</Text>
              <Text style={styles.muted}>{t('search.booking.emailLabel')}: {profile.data.email || t('search.booking.emailRequired')}</Text>
              {!profile.data.email ? <Pressable accessibilityRole="button" onPress={() => setEmailModalVisible(true)}><Text style={styles.actionText}>{t('search.booking.addEmail')}</Text></Pressable> : null}
            </View>
            {expiry.countdown && !offerExpired ? <Text style={styles.muted}>{t('search.offerExpiresIn', { time: expiry.countdown })}</Text> : null}
            {expiry.expired && !booking.isPending ? <Text style={styles.error}>{t('search.offerExpired')}</Text> : null}
            {booking.isError && !expiry.expired ? (
              <Text style={styles.error}>
                {getApiErrorMessage(booking.error, t('search.booking.bookingError'))}
              </Text>
            ) : null}
            {offerExpired ? (
              <PrimaryButton onPress={() => navigation.popToTop()} title={t('search.booking.returnToSearch')} />
            ) : (
              <PrimaryButton disabled={!canSubmit} loading={booking.isPending} onPress={submit} title={t('search.booking.book')} />
            )}
      </ScrollView>
      <BookingTravelerModal
        flight
        onClose={() => { setDocumentModalVisible(false); setEditingTravelerId(null); setEditingDocumentId(null); }}
        onSaved={() => { setDocumentModalVisible(false); setEditingTravelerId(null); setEditingDocumentId(null); }}
        traveler={travelers.data.find(item => item.id === editingTravelerId)}
        editingDocument={travelers.data.flatMap(item => item.documents).find(item => item.id === editingDocumentId)}
        travelers={travelers.data}
        visible={documentModalVisible}
      />
      <AviaContactEmailModal visible={emailModalVisible} onClose={() => setEmailModalVisible(false)} />
    </SafeAreaView>
  );
}

function State({ loading, onBack, error }: { loading?: boolean; onBack: () => void; error?: unknown }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader onBack={onBack} title="Оформление авиабилета" />
      {loading ? <ActivityIndicator color={theme.colors.primary} style={styles.state} /> : <Text style={styles.state}>{getApiErrorMessage(error)}</Text>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: theme.colors.background, flex: 1 },
  content: { padding: theme.sizes.contentPadding, paddingBottom: theme.spacing.xxl },
  state: { ...typography.body, margin: 'auto', textAlign: 'center' },
  sectionTitle: { color: theme.colors.inputValue, fontFamily: theme.fonts.gilroyBold, fontSize: theme.fontSizes.titleSmall, fontWeight: theme.fonts.weights.bold, lineHeight: theme.lineHeights.titleSmall, marginBottom: theme.spacing.sm },
  documentOption: { alignItems: 'center', backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radii.sm, borderWidth: 1, flexDirection: 'row', marginBottom: theme.spacing.sm, padding: theme.spacing.md },
  optionSelected: { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
  documentSelect: { alignItems: 'center', flex: 1, flexDirection: 'row' },
  optionText: { flex: 1 },
  optionTitle: { ...typography.bodySemibold },
  ownerName: { ...typography.bodySmall, color: theme.colors.textSecondary, marginTop: theme.spacing.xxs },
  editDocumentButton: { marginLeft: theme.spacing.sm, paddingVertical: theme.spacing.xs },
  missingDocumentOption: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radii.sm, borderWidth: 1, marginBottom: theme.spacing.sm, padding: theme.spacing.md },
  muted: { ...typography.bodySmall, marginBottom: theme.spacing.sm },
  addAction: { alignItems: 'center', borderColor: theme.colors.primary, borderRadius: theme.radii.sm, borderWidth: 1, marginBottom: theme.spacing.md, padding: theme.spacing.md },
  actionText: { ...typography.bodySemibold, color: theme.colors.primary },
  contactCard: { backgroundColor: theme.colors.surface, borderRadius: theme.radii.sm, marginVertical: theme.spacing.lg, padding: theme.spacing.md },
  error: { ...typography.bodySmall, color: theme.colors.danger, marginBottom: theme.spacing.md },
});
