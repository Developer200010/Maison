export default function Loading() {
  return (
    <div className="frame grid gap-10 pt-16 md:grid-cols-12 md:gap-12" aria-busy="true" aria-label="Loading product">
      <div className="aspect-[3/4] bg-paper-deep md:col-span-7" />
      <div className="space-y-4 md:col-span-5">
        <div className="h-3 w-24 bg-paper-deep" />
        <div className="h-12 w-3/4 bg-paper-deep" />
        <div className="h-6 w-20 bg-paper-deep" />
      </div>
    </div>
  );
}
