import { AppFooter } from "@/components/layout/app-footer";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <p className="text-3xl font-bold">
              <span className="text-primary">e-Genba</span> PEB
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pengelolaan temuan genba · Process Engineering B
            </p>
          </div>
          {children}
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
