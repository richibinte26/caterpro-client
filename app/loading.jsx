export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
      <div className="size-10 animate-spin rounded-full border-4 border-secondary border-t-primary" />
    </div>
  );
}