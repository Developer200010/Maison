export default function Loading() {
  return (
    <div className="frame pt-16" aria-busy="true" aria-label="Loading collection">
      <div className="h-16 w-2/3 bg-paper-deep" />
      <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] bg-paper-deep" />
        ))}
      </div>
    </div>
  );
}
