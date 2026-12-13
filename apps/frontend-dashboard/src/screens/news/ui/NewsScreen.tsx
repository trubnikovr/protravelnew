import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit3, Eye, EyeOff, Newspaper, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { currentAdminQueryOptions } from "@/features/auth/api/auth.api";
import {
  adminNewsQueryKey,
  adminNewsQueryOptions,
  createNews,
  deleteNews,
  updateNews,
} from "@/features/news/api/news.api";
import { NewsFormDialog } from "@/features/news/ui/NewsFormDialog";
import { ApiError } from "@/shared/api/api-client";
import type {
  AdminNewsArticleResponseDto,
  CreateAdminNewsRequestDto,
} from "@/shared/api/generated/v1/models";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { DataTable } from "@/shared/ui/DataTable";
import { Pagination } from "@/shared/ui/Pagination";

export function NewsScreen() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data: admin } = useQuery(currentAdminQueryOptions());
  const [page, setPage] = useState(1);
  const news = useQuery(adminNewsQueryOptions(page));
  const [editing, setEditing] = useState<AdminNewsArticleResponseDto | null>(
    null
  );
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canWrite = admin?.permissions.includes("content.write") ?? false;
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: adminNewsQueryKey });
  const mutationError = (value: unknown, fallback: string) =>
    setError(value instanceof ApiError ? value.message : fallback);
  const save = useMutation({
    mutationFn: (payload: CreateAdminNewsRequestDto) =>
      editing ? updateNews(editing.id, payload) : createNews(payload),
    onSuccess: async () => {
      await refresh();
      setPage(1);
      setEditing(null);
      setCreating(false);
      setError(null);
    },
    onError: (value) => mutationError(value, t("saveNewsError")),
  });
  const toggle = useMutation({
    mutationFn: (article: AdminNewsArticleResponseDto) =>
      updateNews(article.id, { isPublished: !article.isPublished }),
    onSuccess: refresh,
    onError: (value) => mutationError(value, t("saveNewsError")),
  });
  const remove = useMutation({
    mutationFn: deleteNews,
    onSuccess: async () => {
      if (page > 1 && news.data?.data.length === 1) setPage(page - 1);
      await refresh();
    },
    onError: (value) => mutationError(value, t("deleteNewsError")),
  });
  const columns = useMemo<ColumnDef<AdminNewsArticleResponseDto>[]>(
    () => [
      {
        header: t("newsTitle"),
        cell: ({ row }) => (
          <div className="flex max-w-2xl items-start gap-3">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Newspaper className="size-4" />
            </span>
            <div>
              <p className="font-semibold">{row.original.title}</p>
              <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">
                {row.original.summary}
              </p>
            </div>
          </div>
        ),
      },
      {
        header: t("newsCategory"),
        cell: ({ row }) => (
          <Badge>
            {t(
              row.original.category === "promotion"
                ? "newsPromotion"
                : row.original.category === "security"
                ? "newsSecurity"
                : "newsGeneral"
            )}
          </Badge>
        ),
      },
      {
        header: t("status"),
        cell: ({ row }) => (
          <Badge
            className={
              row.original.isPublished
                ? "border-success/25 bg-success/10 text-success"
                : "bg-muted text-muted-foreground"
            }
          >
            {row.original.isPublished ? t("published") : t("draft")}
          </Badge>
        ),
      },
      {
        header: t("updated"),
        cell: ({ row }) => row.original.updatedAt.toLocaleString(i18n.language),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          canWrite ? (
            <div className="flex justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label={
                  row.original.isPublished ? t("unpublish") : t("publish")
                }
                onClick={() => toggle.mutate(row.original)}
              >
                {row.original.isPublished ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("edit")}
                onClick={() => setEditing(row.original)}
              >
                <Edit3 className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("delete")}
                onClick={() => {
                  if (
                    window.confirm(
                      t("deleteNewsConfirm", { title: row.original.title })
                    )
                  ) {
                    remove.mutate(row.original.id);
                  }
                }}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ) : null,
      },
    ],
    [canWrite, i18n.language, remove, t, toggle]
  );

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("news")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("newsSubtitle")}
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> {t("addNews")}
          </Button>
        )}
      </div>
      {error && (
        <div className="my-6 rounded-lg border border-destructive/20 bg-destructive/8 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {news.isError && (
        <div className="mt-6 rounded-xl border p-10 text-center text-destructive">
          {t("loadNewsError")}
        </div>
      )}
      <div className="mt-6">
        <DataTable
          columns={columns}
          data={news.data?.data ?? []}
          emptyText={news.isLoading ? t("loading") : t("noNews")}
        />
        {news.data && <Pagination page={page} totalPages={news.data.meta.pagination.totalPages} total={news.data.meta.pagination.total} onPageChange={setPage} />}
      </div>
      <NewsFormDialog
        key={editing?.id ?? (creating ? "create" : "closed")}
        open={creating || Boolean(editing)}
        article={editing}
        error={save.isError ? error : null}
        onClose={() => {
          setCreating(false);
          setEditing(null);
          setError(null);
        }}
        onSubmit={(payload) => save.mutateAsync(payload).then(() => undefined)}
      />
    </main>
  );
}
