import React from 'react';
import { LearningStyle } from '../types';

interface LearningStyleSelectorProps {
  selectedStyle: LearningStyle;
  onStyleChange: (style: LearningStyle) => void;
  disabled: boolean;
}

const LearningStyleSelector: React.FC<LearningStyleSelectorProps> = ({
  selectedStyle,
  onStyleChange,
  disabled,
}) => {
  const styles = Object.values(LearningStyle);

  return (
    <div className="flex flex-wrap justify-center gap-2 mb-4">
      {styles.map((style) => (
        <button
          key={style}
          onClick={() => onStyleChange(style)}
          disabled={disabled}
          className={`px-3 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ease-in-out
            ${
              selectedStyle === style
                ? 'bg-[var(--accent)] text-white shadow-md ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-gray-800'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {style}
        </button>
      ))}
    </div>
  );
};

export default LearningStyleSelector;