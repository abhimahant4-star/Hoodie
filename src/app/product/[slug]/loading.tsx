export default function Loading() {
  return (
    <div role="status" aria-label="Loading hoodie" className="shell grid animate-pulse gap-12 pb-24 pt-24 lg:grid-cols-[1.62fr_1fr]">
      <div className="aspect-[4/5] bg-off lg:aspect-square" />
      <div className="space-y-5"><div className="h-14 w-4/5 bg-off" /><div className="h-5 w-2/3 bg-off" /><div className="h-8 w-24 bg-off" /><div className="h-40 bg-off" /></div>
    </div>
  );
}
