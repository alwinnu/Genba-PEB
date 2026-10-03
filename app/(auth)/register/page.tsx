import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { register } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Daftar · e-Genba PEB" };

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Akun</CardTitle>
      </CardHeader>
      <CardContent>
        <AuthForm mode="register" action={register} />
      </CardContent>
    </Card>
  );
}
