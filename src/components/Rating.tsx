import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface RatingProps {
  value: number;
  onChange: (value: number) => void;
  maxStars?: number;
  readonly?: boolean;
}

export const Rating: React.FC<RatingProps> = ({ value, onChange, maxStars = 5, readonly = false }) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const stars = Array.from({ length: maxStars }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-2">
      {stars.map((star) => {
        const isFilled = hoverValue !== null ? star <= hoverValue : star <= value;
        const isActive = value === star;

        return (
          <motion.button
            key={star}
            type="button"
            disabled={readonly}
            whileHover={readonly ? {} : { scale: 1.25, rotate: 12 }}
            whileTap={readonly ? {} : { scale: 0.9 }}
            onMouseEnter={readonly ? undefined : () => setHoverValue(star)}
            onMouseLeave={readonly ? undefined : () => setHoverValue(null)}
            onClick={readonly ? undefined : () => onChange(star)}
            className={`relative p-1 focus:outline-none transition-colors duration-150 ${
              readonly ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <Star
              className={`w-8 h-8 transition-colors duration-200 ${
                isFilled
                  ? 'fill-amber-400 text-amber-400 filter drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]'
                  : 'text-slate-300 dark:text-slate-700'
              }`}
            />
            {isActive && !readonly && (
              <motion.span
                layoutId="activeStar"
                className="absolute inset-0 bg-amber-400/10 rounded-full blur-md"
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
};
