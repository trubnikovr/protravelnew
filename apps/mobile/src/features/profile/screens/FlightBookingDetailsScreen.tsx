import React from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { CreditCard, Plane, QrCode, Ticket } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../../../app/navigation/types';
import { ScreenHeader } from '../../../shared/ui';
import { theme, typography } from '../../../shared/theme/theme';
import { useHostedPayment } from '../../payments/model/usePayment';
import { getPaymentOptions } from '../../payments/api/payments.api';
import { getCustomerFlightBooking } from '../api/flight-bookings.api';

type Props = NativeStackScreenProps<ProfileStackParamList, 'FlightBookingDetails'>;
type Segment = {
  origin?: { code?: string; name?: string };
  destination?: { code?: string; name?: string };
  departureLocal?: string;
  arrivalLocal?: string;
  flightNumber?: string;
  carrierName?: string;
};

export function FlightBookingDetailsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  React.useLayoutEffect(() => {
    if (!route.params.afterBooking) return;
    navigation.reset({
      index: 2,
      routes: [
        { name: 'ProfileOverview' },
        { name: 'FlightBookings' },
        { name: 'FlightBookingDetails', params: { orderId: route.params.orderId } },
      ],
    });
  }, [navigation, route.params.afterBooking, route.params.orderId]);
  const order = useQuery({
    queryKey: ['customer', 'flight-bookings', route.params.orderId],
    queryFn: () => getCustomerFlightBooking(route.params.orderId),
  });
  const payment = useHostedPayment();
  const payable = (__DEV__ || Boolean(order.data?.providerManagementAvailable)) && ['booked', 'payment_pending'].includes(order.data?.status ?? '');
  const options = useQuery({
    queryKey: ['customer', 'flight-payment-options', route.params.orderId],
    queryFn: () => getPaymentOptions({ payableType: 'flight_order', payableId: route.params.orderId }),
    enabled: payable,
    retry: false,
  });

  const pay = (paymentMethod: 'SBP' | 'ACQUIRING') => payment.mutate(
    { payableType: 'flight_order', payableId: route.params.orderId, paymentMethod },
    {
      onSuccess: result => Alert.alert(
        t(result.status === 'succeeded' ? 'payments.successTitle' : 'payments.pendingTitle'),
        t(result.status === 'succeeded' ? 'payments.successText' : 'payments.pendingText'),
      ),
      onError: () => Alert.alert(t('payments.errorTitle'), t('payments.errorText')),
    },
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScreenHeader onBack={navigation.goBack} title={t('profile.flightTicketTitle')} />
      {order.isPending ? <ActivityIndicator color={theme.colors.primary} style={styles.state} /> : null}
      {order.isError ? (
        <View style={styles.stateContainer}>
          <Text style={styles.stateText}>{t('profile.flightBookingsError')}</Text>
          <Pressable accessibilityRole="button" onPress={() => order.refetch()}><Text style={styles.retry}>{t('common.retry')}</Text></Pressable>
        </View>
      ) : null}
      {order.data ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.ticket}>
            <View style={styles.ticketHeader}>
              <View style={styles.carrierRow}>
                <Plane color={theme.colors.primary} size={20} />
                <Text style={styles.carrier}>{order.data.offer.carrierName || order.data.offer.carrierCode}</Text>
              </View>
              <Text style={styles.status}>{t(`profile.flightStatuses.${order.data.status}`)}</Text>
            </View>
            {getSegments(order.data.offer.itineraries).map((segment, index) => (
              <View key={`${order.data.id}-${index}`} style={styles.segment}>
                <View style={styles.routeRow}>
                  <View style={styles.airport}>
                    <Text style={styles.airportCode}>{segment.origin?.code ?? '—'}</Text>
                    <Text style={styles.time}>{formatFlightTime(segment.departureLocal)}</Text>
                    <Text numberOfLines={2} style={styles.airportName}>{segment.origin?.name ?? ''}</Text>
                  </View>
                  <View style={styles.routeLine}><View style={styles.dot} /><View style={styles.line} /><Ticket color={theme.colors.primary} size={16} /></View>
                  <View style={[styles.airport, styles.destination]}>
                    <Text style={styles.airportCode}>{segment.destination?.code ?? '—'}</Text>
                    <Text style={styles.time}>{formatFlightTime(segment.arrivalLocal)}</Text>
                    <Text numberOfLines={2} style={styles.airportName}>{segment.destination?.name ?? ''}</Text>
                  </View>
                </View>
                <Text style={styles.segmentMeta}>{segment.carrierName ?? order.data.offer.carrierName}{segment.flightNumber ? ` · ${segment.flightNumber}` : ''}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <Text style={styles.label}>{t('profile.flightOrderDate')}</Text>
            <Text style={styles.value}>{order.data.createdAt.toLocaleString('ru-RU')}</Text>
            {typeof (order.data.recordLocator as unknown) === 'string' && order.data.recordLocator ? (
              <>
                <Text style={styles.label}>{t('profile.recordLocator')}</Text>
                <Text style={styles.recordLocator}>{order.data.recordLocator as unknown as string}</Text>
              </>
            ) : null}
            {order.data.bookingExpiresAt ? (
              <>
                <Text style={styles.label}>{t('profile.bookingTimeLimit')}</Text>
                <Text style={styles.value}>{new Date(order.data.bookingExpiresAt as unknown as string).toLocaleString('ru-RU')}</Text>
              </>
            ) : null}
            {order.data.providerManagementAvailable === false && ['booked', 'payment_pending', 'paid'].includes(order.data.status) ? (
              <Text style={styles.notice}>{t('search.booking.providerReferencePending')}</Text>
            ) : null}
            {order.data.ticketIssueStatus === 'issued' ? (
              <View style={styles.issuedTicket}>
                <Text style={styles.issuedTitle}>{t('profile.flightTicketIssued')}</Text>
                {order.data.ticketNumbers.map((number, index) => <Text key={`${number}-${index}`} style={styles.ticketNumber}>{number}</Text>)}
              </View>
            ) : null}
            {order.data.status === 'paid' && order.data.ticketIssueStatus !== 'issued' ? (
              <Text style={styles.notice}>{t(`profile.ticketIssue.${order.data.ticketIssueStatus}`)}</Text>
            ) : null}
            <View style={[styles.priceRow, styles.divider]}>
              <Text style={styles.label}>{t('profile.flightTicketPrice')}</Text>
              <Text style={styles.price}>{order.data.offer.formatted}</Text>
            </View>
          </View>
          {payable ? (
            <View style={styles.paymentOptions}>
              <Text style={styles.paymentTitle}>{t('profile.choosePaymentMethod')}</Text>
              {options.isPending ? <ActivityIndicator color={theme.colors.primary} /> : null}
              {options.isError ? <Text style={styles.notice}>{t('profile.paymentOptionsError')}</Text> : null}
              {options.data?.map(option => (
                <Pressable accessibilityRole="button" disabled={payment.isPending} key={option.method} onPress={() => pay(option.method)} style={styles.paymentOption}>
                  <View style={styles.paymentIcon}>
                    {option.imageKey === 'sbp' ? <QrCode color={theme.colors.primary} size={22} /> : <CreditCard color={theme.colors.primary} size={22} />}
                  </View>
                  <Text style={styles.paymentOptionTitle}>{option.title}</Text>
                  {payment.isPending ? <ActivityIndicator color={theme.colors.primary} /> : <Text style={styles.paymentArrow}>›</Text>}
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

function getSegments(itineraries: unknown[]): Segment[] {
  return itineraries.flatMap(itinerary => {
    if (!itinerary || typeof itinerary !== 'object') return [];
    const segments = (itinerary as { segments?: unknown }).segments;
    return Array.isArray(segments) ? segments as Segment[] : [];
  });
}

function formatFlightTime(value?: string): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: theme.colors.background, flex: 1 },
  content: { gap: theme.spacing.md, padding: theme.sizes.contentPadding },
  ticket: { backgroundColor: theme.colors.surface, borderRadius: theme.radii.md, padding: theme.spacing.md, ...theme.shadows.card },
  ticketHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  carrierRow: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: theme.spacing.sm },
  carrier: { ...typography.bodySemibold, flex: 1 },
  status: { ...typography.caption, color: theme.colors.primary },
  segment: { borderBottomColor: theme.colors.border, borderBottomWidth: 1, marginTop: theme.spacing.lg, paddingBottom: theme.spacing.md },
  routeRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  airport: { flex: 1 },
  destination: { alignItems: 'flex-end' },
  airportCode: { ...typography.titleSmall },
  time: { ...typography.bodySmall, color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
  airportName: { ...typography.caption, color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
  routeLine: { alignItems: 'center', flex: 1, flexDirection: 'row', marginHorizontal: theme.spacing.sm },
  dot: { backgroundColor: theme.colors.primary, borderRadius: theme.radii.pill, height: 7, width: 7 },
  line: { backgroundColor: theme.colors.border, flex: 1, height: 1 },
  segmentMeta: { ...typography.caption, color: theme.colors.textSecondary, marginTop: theme.spacing.sm },
  divider: { borderTopColor: theme.colors.border, borderTopWidth: 1, marginTop: theme.spacing.md, paddingTop: theme.spacing.md },
  label: { ...typography.caption, color: theme.colors.textSecondary, marginTop: theme.spacing.md },
  value: { ...typography.bodySmall, marginTop: theme.spacing.xs },
  recordLocator: { ...typography.titleSmall, letterSpacing: 1.2, marginTop: theme.spacing.xs },
  notice: { ...typography.bodySmall, color: theme.colors.textSecondary, marginTop: theme.spacing.md },
  issuedTicket: { backgroundColor: theme.colors.primarySoft, borderRadius: theme.radii.sm, marginTop: theme.spacing.md, padding: theme.spacing.md },
  issuedTitle: { ...typography.bodySemibold, color: theme.colors.success },
  ticketNumber: { ...typography.titleSmall, marginTop: theme.spacing.xs },
  paymentOptions: { gap: theme.spacing.sm },
  paymentTitle: { ...typography.bodySemibold },
  paymentOption: { alignItems: 'center', backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radii.md, borderWidth: 1, flexDirection: 'row', gap: theme.spacing.md, padding: theme.spacing.md },
  paymentIcon: { alignItems: 'center', backgroundColor: theme.colors.primarySoft, borderRadius: theme.radii.sm, height: 44, justifyContent: 'center', width: 44 },
  paymentOptionTitle: { ...typography.bodySemibold, flex: 1 },
  paymentArrow: { ...typography.titleSmall, color: theme.colors.textSecondary },
  priceRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  price: { ...typography.titleSmall },
  state: { flex: 1 },
  stateContainer: { alignItems: 'center', flex: 1, gap: theme.spacing.md, justifyContent: 'center', padding: theme.spacing.xl },
  stateText: { ...typography.body, color: theme.colors.textSecondary, textAlign: 'center' },
  retry: { ...typography.bodySemibold, color: theme.colors.primary },
});
