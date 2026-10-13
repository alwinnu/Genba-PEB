"use client";

import { useState } from "react";

import {
  saveArea,
  saveCategory,
  saveMachine,
  saveSubcategory,
  saveUser,
  setActive,
  setUserActive,
} from "@/app/(app)/master/actions";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ROLE_LABELS } from "@/lib/nav";
import type { Database, UserRole } from "@/lib/supabase/types";
import { EntityManager, Field } from "./entity-manager";

type Row<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
type Area = Row<"areas">;
type Machine = Row<"machines">;
type Category = Row<"categories">;
type Subcategory = Row<"subcategories">;
type Profile = Row<"profiles">;

export function AreaManager({ areas }: { areas: Area[] }) {
  return (
    <EntityManager
      items={areas}
      noun="Area"
      getId={(a) => a.id}
      getTitle={(a) => a.name}
      getSubtitle={(a) => a.plant ?? "-"}
      isActive={(a) => a.is_active}
      saveAction={saveArea}
      toggleAction={(id, active) => setActive("areas", Number(id), active)}
      renderFields={(a) => (
        <>
          <Field label="Nama area" htmlFor="name">
            <Input id="name" name="name" defaultValue={a?.name} required autoFocus />
          </Field>
          <Field label="Plant" htmlFor="plant">
            <Input id="plant" name="plant" defaultValue={a?.plant ?? "AHMPM"} />
          </Field>
        </>
      )}
    />
  );
}

export function MachineManager({ machines, areas }: { machines: Machine[]; areas: Area[] }) {
  const [areaFilter, setAreaFilter] = useState("");
  const areaName = new Map(areas.map((a) => [a.id, a.name]));
  const shown = areaFilter ? machines.filter((m) => m.area_id === Number(areaFilter)) : machines;

  return (
    <EntityManager
      items={shown}
      noun="Mesin"
      getId={(m) => m.id}
      getTitle={(m) => m.code}
      getSubtitle={(m) => [areaName.get(m.area_id), m.name].filter(Boolean).join(" · ")}
      isActive={(m) => m.is_active}
      saveAction={saveMachine}
      toggleAction={(id, active) => setActive("machines", Number(id), active)}
      emptyText={areaFilter ? "Belum ada mesin di area ini." : "Belum ada data."}
      toolbar={
        <Field label="Filter area" htmlFor="area-filter">
          <NativeSelect
            id="area-filter"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
          >
            <option value="">Semua area</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.is_active ? "" : " (nonaktif)"}
              </option>
            ))}
          </NativeSelect>
        </Field>
      }
      renderFields={(m) => (
        <>
          <Field label="Area" htmlFor="area_id">
            <NativeSelect
              id="area_id"
              name="area_id"
              defaultValue={m?.area_id ?? areaFilter}
              required
            >
              <option value="">Pilih area</option>
              {areas
                .filter((a) => a.is_active || a.id === m?.area_id)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </NativeSelect>
          </Field>
          <Field label="Kode mesin / OP" htmlFor="code">
            <Input id="code" name="code" defaultValue={m?.code} required placeholder="mis. OP100" />
          </Field>
          <Field label="Nama mesin" htmlFor="name">
            <Input id="name" name="name" defaultValue={m?.name ?? ""} />
          </Field>
        </>
      )}
    />
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <EntityManager
      items={categories}
      noun="Kategori"
      getId={(c) => c.id}
      getTitle={(c) => (
        <>
          <span
            aria-hidden
            className="h-4 w-4 shrink-0 rounded-full border"
            style={{ backgroundColor: c.color_code ?? undefined }}
          />
          {c.name}
        </>
      )}
      getSubtitle={(c) => `SLA ${c.sla_days} hari · urutan ${c.sort_order ?? 0}`}
      isActive={(c) => c.is_active}
      saveAction={saveCategory}
      toggleAction={(id, active) => setActive("categories", Number(id), active)}
      renderFields={(c) => (
        <>
          <Field label="Nama kategori" htmlFor="name">
            <Input id="name" name="name" defaultValue={c?.name} required />
          </Field>
          <Field
            label="SLA (hari)"
            htmlFor="sla_days"
            hint="Batas penyelesaian temuan baru. Temuan yang sudah ada tidak berubah."
          >
            <Input
              id="sla_days"
              name="sla_days"
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              defaultValue={c?.sla_days ?? 3}
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Warna" htmlFor="color_code">
              <Input
                id="color_code"
                name="color_code"
                type="color"
                defaultValue={c?.color_code ?? "#6B7280"}
                className="p-1"
              />
            </Field>
            <Field label="Urutan" htmlFor="sort_order">
              <Input
                id="sort_order"
                name="sort_order"
                type="number"
                inputMode="numeric"
                defaultValue={c?.sort_order ?? 0}
              />
            </Field>
          </div>
        </>
      )}
    />
  );
}

export function SubcategoryManager({
  subcategories,
  categories,
}: {
  subcategories: Subcategory[];
  categories: Category[];
}) {
  const [categoryFilter, setCategoryFilter] = useState("");
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const shown = categoryFilter
    ? subcategories.filter((s) => s.category_id === Number(categoryFilter))
    : subcategories;

  return (
    <EntityManager
      items={shown}
      noun="Sub-kategori"
      getId={(s) => s.id}
      getTitle={(s) => s.name}
      getSubtitle={(s) => categoryName.get(s.category_id) ?? "-"}
      isActive={(s) => s.is_active}
      saveAction={saveSubcategory}
      toggleAction={(id, active) => setActive("subcategories", Number(id), active)}
      toolbar={
        <Field label="Filter kategori" htmlFor="category-filter">
          <NativeSelect
            id="category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
      }
      renderFields={(s) => (
        <>
          <Field label="Kategori" htmlFor="category_id">
            <NativeSelect
              id="category_id"
              name="category_id"
              defaultValue={s?.category_id ?? categoryFilter}
              required
            >
              <option value="">Pilih kategori</option>
              {categories
                .filter((c) => c.is_active || c.id === s?.category_id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </NativeSelect>
          </Field>
          <Field label="Nama sub-kategori" htmlFor="name">
            <Input id="name" name="name" defaultValue={s?.name} required />
          </Field>
        </>
      )}
    />
  );
}

const ROLE_OPTIONS = Object.entries(ROLE_LABELS) as [UserRole, string][];

export function UserManager({ users, currentUserId }: { users: Profile[]; currentUserId: string }) {
  const nameById = new Map(users.map((u) => [u.id, u.full_name]));

  return (
    <EntityManager
      items={users}
      noun="Pengguna"
      canCreate={false}
      toolbar={
        <p className="text-sm text-muted-foreground">
          Pengguna baru mendaftar sendiri lewat halaman Daftar dan otomatis menjadi PIC. Ubah
          role-nya di sini.
        </p>
      }
      getId={(u) => u.id}
      getTitle={(u) => (
        <>
          {u.full_name}
          {u.id === currentUserId && <span className="text-sm text-muted-foreground">(Anda)</span>}
        </>
      )}
      getSubtitle={(u) =>
        [ROLE_LABELS[u.role], u.department, u.email].filter(Boolean).join(" · ")
      }
      isActive={(u) => u.is_active}
      saveAction={saveUser}
      toggleAction={(id, active) => setUserActive(String(id), active)}
      renderFields={(u) =>
        u && (
          <>
            <Field label="Nama lengkap" htmlFor="full_name">
              <Input id="full_name" name="full_name" defaultValue={u.full_name} required />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input id="email" value={u.email} readOnly disabled />
            </Field>
            <Field label="Role" htmlFor="role">
              <NativeSelect id="role" name="role" defaultValue={u.role}>
                {ROLE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Departemen" htmlFor="department">
              <Input id="department" name="department" defaultValue={u.department ?? ""} />
            </Field>
            <Field label="Atasan" htmlFor="supervisor_id">
              <NativeSelect
                id="supervisor_id"
                name="supervisor_id"
                defaultValue={u.supervisor_id ?? ""}
              >
                <option value="">Tidak ada</option>
                {users
                  .filter((other) => other.id !== u.id && other.is_active)
                  .map((other) => (
                    <option key={other.id} value={other.id}>
                      {nameById.get(other.id)}
                    </option>
                  ))}
              </NativeSelect>
            </Field>
          </>
        )
      }
    />
  );
}
