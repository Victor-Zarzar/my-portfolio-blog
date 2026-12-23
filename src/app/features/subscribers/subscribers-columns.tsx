"use client";

import type { Column, ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Trash2, UserX } from "lucide-react";
import type { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useTransition } from "react";
import { toast } from "sonner";
import { formatDateUTC } from "@/app/shared/helpers/format-date";
import type { SubscriberRow } from "@/app/shared/types/subscribers/subscribers";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/app/shared/ui/alert-dialog";
import { Badge } from "@/app/shared/ui/badge";
import { Button } from "@/app/shared/ui/button";
import { deleteSubscriber, unsubscribeSubscriber } from "./subscribers-actions";
import type { SubscribersTableFeatures } from "./subscribers-table-features";

type T = ReturnType<typeof useTranslations>;

function SortableHeader({
  column,
  label,
}: {
  column: Column<SubscribersTableFeatures, SubscriberRow>;
  label: string;
}) {
  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {label}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  );
}

function ConfirmAction({
  icon,
  label,
  description,
  action,
  t,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  action: () => Promise<{ success: boolean }>;
  t: T;
}) {
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const { success } = await action();
      if (success) {
        toast.success(t("toast.success"));
      } else {
        toast.error(t("toast.error"));
      }
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          disabled={isPending}
          aria-label={label}
        >
          {icon}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("dialog.cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            {t("dialog.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function getSubscribersColumns(
  t: T,
): ColumnDef<SubscribersTableFeatures, SubscriberRow>[] {
  return [
    {
      id: "email",
      accessorFn: (row) => row.email,
      header: ({ column }) => (
        <SortableHeader column={column} label={t("table.email")} />
      ),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.email}</span>
      ),
      filterFn: (row, _id, value) =>
        row.original.email.includes(String(value).trim().toLowerCase()),
    },
    {
      id: "locale",
      accessorFn: (row) => row.locale,
      header: ({ column }) => (
        <SortableHeader column={column} label={t("table.locale")} />
      ),
      cell: ({ row }) => row.original.locale.toUpperCase(),
    },
    {
      id: "status",
      accessorFn: (row) => row.status,
      header: ({ column }) => (
        <SortableHeader column={column} label={t("table.status")} />
      ),
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === "confirmed" ? "default" : "outline"}
        >
          {t(`status.${row.original.status}`)}
        </Badge>
      ),
      filterFn: (row, _id, value) => row.original.status === value,
    },
    {
      id: "createdAt",
      accessorFn: (row) => row.createdAt.getTime(),
      header: ({ column }) => (
        <SortableHeader column={column} label={t("table.createdAt")} />
      ),
      cell: ({ row }) => formatDateUTC(row.original.createdAt),
    },
    {
      id: "actions",
      header: () => <div className="text-right">{t("table.actions")}</div>,
      cell: ({ row }) => {
        const { id, email, status } = row.original;

        return (
          <div className="flex justify-end gap-1">
            {status !== "unsubscribed" && (
              <ConfirmAction
                t={t}
                icon={<UserX className="h-4 w-4" />}
                label={t("dialog.unsubscribeTitle")}
                description={t("dialog.unsubscribeDescription", { email })}
                action={() => unsubscribeSubscriber(id)}
              />
            )}
            <ConfirmAction
              t={t}
              icon={<Trash2 className="h-4 w-4 text-destructive" />}
              label={t("dialog.deleteTitle")}
              description={t("dialog.deleteDescription", { email })}
              action={() => deleteSubscriber(id)}
            />
          </div>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
