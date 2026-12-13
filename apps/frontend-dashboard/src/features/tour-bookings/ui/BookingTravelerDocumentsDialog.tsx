import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  createTravelerDocument,
  deleteTravelerDocument,
  travelersQueryOptions,
  updateTravelerDocument,
} from "@/features/customers/api/customers.api";
import {
  DocumentFormDialog,
  type DocumentFormPayload,
} from "@/features/customers/ui/DocumentFormDialog";
import type {
  CreateTravelerDocumentRequestDto,
  TravelerDocumentResponseDto,
  UpdateTravelerDocumentRequestDto,
} from "@/shared/api/generated/v1/models";
import { Button } from "@/shared/ui/Button";
import { Dialog } from "@/shared/ui/Dialog";

interface Props {
  customerId: string;
  travelerId: string;
  travelerName: string;
  onClose: () => void;
}

export function BookingTravelerDocumentsDialog({
  customerId,
  travelerId,
  travelerName,
  onClose,
}: Props) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [formDocument, setFormDocument] =
    useState<TravelerDocumentResponseDto | null | undefined>(undefined);
  const travelers = useQuery(travelersQueryOptions(customerId, 1, 100));
  const traveler = travelers.data?.data.find((item) => item.id === travelerId);
  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: ["admin", "customers", customerId],
    });
  const save = useMutation({
    mutationFn: (payload: DocumentFormPayload) =>
      formDocument
        ? updateTravelerDocument(
            customerId,
            travelerId,
            formDocument.id,
            payload as UpdateTravelerDocumentRequestDto,
          )
        : createTravelerDocument(
            customerId,
            travelerId,
            payload as CreateTravelerDocumentRequestDto,
          ),
    onSuccess: async () => {
      await refresh();
      setFormDocument(undefined);
    },
  });
  const remove = useMutation({
    mutationFn: (documentId: string) =>
      deleteTravelerDocument(customerId, travelerId, documentId),
    onSuccess: refresh,
  });

  if (formDocument !== undefined) {
    return (
      <DocumentFormDialog
        key={formDocument?.id ?? "new"}
        open
        document={formDocument}
        saving={save.isPending}
        error={save.error?.message}
        onClose={() => setFormDocument(undefined)}
        onSubmit={(payload) => save.mutateAsync(payload).then(() => undefined)}
      />
    );
  }

  return (
    <Dialog
      open
      title={t("manageTravelerDocuments")}
      description={travelerName}
      onClose={onClose}
    >
      <div className="space-y-4 p-6">
        {travelers.isLoading && (
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        )}
        {travelers.isError && (
          <p className="text-sm text-destructive">
            {travelers.error.message}
          </p>
        )}
        {!travelers.isLoading && !travelers.isError && !traveler && (
          <p className="text-sm text-destructive">
            {t("travelerProfileNotFound")}
          </p>
        )}
        {traveler?.documents.map((document) => (
          <div
            key={document.id}
            className="flex items-center gap-3 rounded-lg border p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {t(
                  {
                    national_passport: "nationalPassport",
                    international_passport: "internationalPassport",
                    id_card: "idCard",
                    birth_certificate: "birthCertificate",
                    passport: "passportDocument",
                  }[document.type] ?? document.type,
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {document.maskedNumber} · {document.issuingCountryCode}
                {document.expiresAt
                  ? ` · ${document.expiresAt.toLocaleDateString(i18n.language)}`
                  : ""}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFormDocument(document)}
            >
              {t("edit")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm(t("deleteTravelerDocumentConfirm"))) {
                  remove.mutate(document.id);
                }
              }}
            >
              {t("delete")}
            </Button>
          </div>
        ))}
        {traveler && traveler.documents.length === 0 && (
          <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
            {t("noTravelerDocuments")}
          </p>
        )}
        {remove.error && (
          <p className="text-sm text-destructive">{remove.error.message}</p>
        )}
        <div className="flex justify-between gap-3 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={!traveler}
            onClick={() => setFormDocument(null)}
          >
            {t("addDocument")}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("close")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
