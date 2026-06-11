export default function VerseSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="h-10 w-48 mx-auto bg-zen-line rounded animate-pulse" />

      <div className="bg-zen-cream rounded-2xl p-8 border border-zen-line shadow-zen">
        <div className="h-6 w-32 mb-6 mx-auto bg-zen-line rounded animate-pulse" />

        <div className="space-y-3 mb-8">
          <div className="h-6 w-full bg-zen-line rounded animate-pulse" />
          <div className="h-6 w-5/6 mx-auto bg-zen-line rounded animate-pulse" />
          <div className="h-6 w-4/6 mx-auto bg-zen-line rounded animate-pulse" />
        </div>

        <div className="space-y-2 mb-6">
          <div className="h-4 w-full bg-zen-line/60 rounded animate-pulse" />
          <div className="h-4 w-full bg-zen-line/60 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-zen-line/60 rounded animate-pulse" />
        </div>

        <div className="h-5 w-24 ml-auto bg-zen-line/40 rounded animate-pulse" />
      </div>

      <div className="flex justify-center">
        <div className="h-16 w-16 rounded-full bg-zen-line animate-pulse" />
      </div>

      <div className="bg-zen-cream rounded-2xl p-6 border border-zen-line shadow-zen">
        <div className="h-6 w-32 mb-4 bg-zen-line rounded animate-pulse" />
        <div className="h-32 w-full bg-zen-line/30 rounded-xl mb-4 animate-pulse" />
        <div className="flex justify-between items-center">
          <div className="h-4 w-20 bg-zen-line/40 rounded animate-pulse" />
          <div className="h-10 w-24 bg-zen-line/60 rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}
