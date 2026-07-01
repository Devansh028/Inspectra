import { motion } from 'framer-motion';

export function Button({ children, variant = 'primary', className = '', size = 'md', ...props }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-50 relative overflow-hidden";
  
  const variants = {
    primary: "bg-accent text-white hover:bg-red-500 shadow-glow focus:ring-accent",
    secondary: "bg-surface border border-line text-primary hover:bg-line focus:ring-secondary",
    ghost: "bg-transparent text-secondary hover:bg-surface hover:text-primary focus:ring-secondary",
    danger: "bg-red-900/30 border border-red-500/50 text-red-400 hover:bg-red-900/50 focus:ring-red-500"
  };

  const sizes = {
    sm: "h-8 px-3 py-1 text-xs",
    md: "h-10 px-4 py-2 text-sm",
    lg: "h-12 px-6 py-3 text-base"
  };

  return (
    <motion.button
      whileTap={{ scale: props.disabled ? 1 : 0.97 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
