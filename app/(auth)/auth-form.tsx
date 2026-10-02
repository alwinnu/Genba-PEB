"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthFormState } from "./actions";

type Field = {
  name: string;
  label: string;
  type: string;
  autoComplete: string;
};

const FIELDS: Record<"login" | "register", Field[]> = {
  login: [
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
  ],
  register: [
    { name: "full_name", label: "Nama lengkap", type: "text", autoComplete: "name" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
  ],
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Memproses..." : label}
    </Button>
  );
}

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "register";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
}) {
  const [state, formAction] = useFormState(action, undefined);
  const isLogin = mode === "login";

  return (
    <form action={formAction} className="space-y-5">
      {FIELDS[mode].map((field) => (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name} className="text-base">
            {field.label}
          </Label>
          <Input
            id={field.name}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            minLength={field.name === "password" && !isLogin ? 6 : undefined}
            required
          />
        </div>
      ))}

      {state?.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.info && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">
          {state.info}
        </p>
      )}

      <SubmitButton label={isLogin ? "Masuk" : "Daftar"} />

      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          {isLogin ? "Daftar" : "Masuk"}
        </Link>
      </p>
    </form>
  );
}
