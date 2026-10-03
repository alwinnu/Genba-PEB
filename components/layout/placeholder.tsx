export function Placeholder({ title }: { title: string }) {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="text-muted-foreground">Belum tersedia</p>
    </div>
  );
}
