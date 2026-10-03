import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { login } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Masuk · e-Genba PEB" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Masuk</CardTitle>
      </CardHeader>
      <CardContent>
        {searchParams.error === "confirm" && (
          <p role="alert" className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            Link konfirmasi tidak valid atau sudah kedaluwarsa. Silakan masuk atau daftar ulang.
          </p>
        )}
        <AuthForm mode="login" action={login} />
      </CardContent>
    </Card>
  );
}
