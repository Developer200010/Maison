export default function Loading() {
  return (
    <div className="frame grid gap-10 pt-16 md:grid-cols-12" aria-busy="true" aria-label="Loading story">
      <div className="aspect-[4/5] bg-paper-deep md:col-span-7" />
      <div className="space-y-4 md:col-span-5">
        <div className="h-3 w-24 bg-paper-deep" />
        <div className="h-24 w-full bg-paper-deep" />
      </div>
    </div>
  );
}
