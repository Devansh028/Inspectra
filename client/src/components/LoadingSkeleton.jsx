export function LoadingSkeleton({ rows = 4, className = 'h-12' }) {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: rows }).map((_, index) => (
        <div 
          key={index} 
          className={`animate-pulse rounded-md bg-surface/80 border border-line/30 ${className}`} 
          style={{ opacity: Math.max(0.3, 1 - (index * 0.15)) }}
        />
      ))}
    </div>
  );
}
