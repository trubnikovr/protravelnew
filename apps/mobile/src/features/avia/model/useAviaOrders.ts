import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { createAndBookFlightOrder } from '../api/avia-orders.api';
import type { CreateFlightOrderRequestDto } from '../../../shared/api/generated/v1/models';

export function useCreateAndBookFlightOrder() {
  const queryClient = useQueryClient();
  const attempt = useRef<{ request: string; key: string } | null>(null);
  return useMutation({ mutationFn: async (input: CreateFlightOrderRequestDto) => {
    const request = JSON.stringify(input);
    if (attempt.current?.request !== request) {
      attempt.current = { request, key: `flight-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    }
    try {
      return await createAndBookFlightOrder(input, attempt.current.key);
    } catch (error) {
      attempt.current = null;
      throw error;
    }
  }, onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['customer', 'flight-bookings'] });
  } });
}
