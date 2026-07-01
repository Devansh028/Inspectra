import { useState, useRef, useEffect } from 'react';

export function SplitPane({ leftPane, rightPane, initialLeftWidth = 50, minWidth = 20 }) {
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging.current || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      let newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      
      // Enforce min widths
      if (newLeftWidth < minWidth) newLeftWidth = minWidth;
      if (newLeftWidth > 100 - minWidth) newLeftWidth = 100 - minWidth;
      
      setLeftWidth(newLeftWidth);
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [minWidth]);

  return (
    <div ref={containerRef} className="flex-1 flex h-full w-full rounded-xl overflow-hidden border border-line bg-ink shadow-2xl relative min-h-0">
      <div 
        className="flex flex-col h-full bg-panel/30 shrink-0" 
        style={{ width: `${leftWidth}%` }}
      >
        {leftPane}
      </div>
      
      <div 
        className="w-1.5 bg-surface hover:bg-accent/40 transition-colors cursor-col-resize z-10 flex flex-col justify-center items-center border-x border-line/50 group shrink-0"
        onMouseDown={() => {
          isDragging.current = true;
          document.body.style.cursor = 'col-resize';
          document.body.style.userSelect = 'none';
        }}
      >
        <div className="w-0.5 h-6 rounded-full bg-secondary/30 group-hover:bg-accent/50 transition-colors" />
      </div>
      
      <div 
        className="flex flex-col h-full bg-ink relative min-w-0 flex-1"
      >
        {rightPane}
      </div>
    </div>
  );
}
