/**
 * LoadingState - Skeleton loading state for the transactions table
 */
export function LoadingState() {
  return (
    <div className="w-full p-8 border border-[var(--color-border-primary)] rounded-lg bg-[var(--color-bg-card)]">
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-[var(--color-bg-hover)] rounded w-1/4"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-4 bg-[var(--color-bg-hover)] rounded"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LoadingState;
