"use client";

import { useEffect, useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Pencil, Plus } from "lucide-react";

import type { FormState } from "@/app/(app)/master/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type Id = number | string;

export type EntityManagerProps<T> = {
  items: T[];
  noun: string; // e.g. "Area" → "Tambah Area", "Edit Area"
  getId: (item: T) => Id;
  getTitle: (item: T) => React.ReactNode;
  getSubtitle?: (item: T) => React.ReactNode;
  isActive: (item: T) => boolean;
  // Form fields only; id / is_active / submit are handled here.
  renderFields: (item: T | null) => React.ReactNode;
  saveAction: (prev: FormState, formData: FormData) => Promise<FormState>;
  toggleAction: (id: Id, active: boolean) => Promise<{ error?: string; ok?: boolean }>;
  canCreate?: boolean;
  toolbar?: React.ReactNode;
  emptyText?: string;
};

export function EntityManager<T>({
  items,
  noun,
  getId,
  getTitle,
  getSubtitle,
  isActive,
  renderFields,
  saveAction,
  toggleAction,
  canCreate = true,
  toolbar,
  emptyText = "Belum ada data.",
}: EntityManagerProps<T>) {
  // undefined = closed, null = creating, T = editing
  const [editing, setEditing] = useState<T | null | undefined>(undefined);
  const [toggleError, setToggleError] = useState<string>();
  const [pendingId, setPendingId] = useState<Id>();
  const [, startTransition] = useTransition();

  function toggle(item: T) {
    const id = getId(item);
    setToggleError(undefined);
    setPendingId(id);
    startTransition(async () => {
      const result = await toggleAction(id, !isActive(item));
      if (result.error) setToggleError(result.error);
      setPendingId(undefined);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">{toolbar}</div>
        {canCreate && (
          <Button onClick={() => setEditing(null)}>
            <Plus />
            Tambah {noun}
          </Button>
        )}
      </div>

      {toggleError && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {toggleError}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {items.map((item) => {
            const id = getId(item);
            const active = isActive(item);
            return (
              <li key={id} className="flex items-center gap-2 py-2 pl-4 pr-2">
                <div className={active ? "min-w-0 flex-1" : "min-w-0 flex-1 opacity-60"}>
                  <div className="flex flex-wrap items-center gap-2 font-medium">
                    {getTitle(item)}
                    {!active && <Badge variant="muted">Nonaktif</Badge>}
                  </div>
                  {getSubtitle && (
                    <div className="truncate text-sm text-muted-foreground">{getSubtitle(item)}</div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${noun}`}
                  onClick={() => setEditing(item)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="outline"
                  className="w-28 shrink-0 px-2 text-sm"
                  disabled={pendingId === id}
                  onClick={() => toggle(item)}
                >
                  {pendingId === id ? "..." : active ? "Nonaktifkan" : "Aktifkan"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? `Edit ${noun}` : `Tambah ${noun}`}
      >
        {editing !== undefined && (
          <EntityForm
            // Fresh form state for every open.
            key={editing ? String(getId(editing)) : "new"}
            id={editing ? getId(editing) : undefined}
            active={editing ? isActive(editing) : undefined}
            action={saveAction}
            onDone={() => setEditing(undefined)}
          >
            {renderFields(editing)}
          </EntityForm>
        )}
      </Dialog>
    </div>
  );
}

function EntityForm({
  id,
  active,
  action,
  onDone,
  children,
}: {
  id?: Id;
  active?: boolean;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  onDone: () => void;
  children: React.ReactNode;
}) {
  const [state, formAction] = useFormState(action, undefined);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      {children}

      {active !== undefined && (
        <label className="flex min-h-11 items-center gap-3">
          <input type="hidden" name="is_active_present" value="1" />
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={active}
            className="h-5 w-5 accent-primary"
          />
          <span className="text-base">Aktif</span>
        </label>
      )}

      {state?.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyimpan..." : "Simpan"}
    </Button>
  );
}

// Label + control pair used by every form.
export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-base">
        {label}
      </Label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
