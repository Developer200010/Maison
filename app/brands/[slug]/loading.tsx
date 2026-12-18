export default function Loading() {
  return (
    <div className="frame pt-16" aria-busy="true" aria-label="Loading brand">
      <div className="aspect-[21/9] w-full bg-paper-deep" />
      <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[3/4] bg-paper-deep" />
        ))}
      </div>
    </div>
  );
}
