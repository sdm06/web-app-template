export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-7xl items-center justify-center px-4">
      <div className="space-y-4 text-center">
        <div className="bg-primary/20 mx-auto size-10 animate-pulse rounded-full" />
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    </div>
  );
}
