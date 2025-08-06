import React from 'react';
import { DrawingType } from '@/types';
import './TypeSelector.css';

interface TypeSelectorProps {
    drawingType: DrawingType;
    onTypeChange: (type: DrawingType) => void;
    disabled?: boolean;
}

export const TypeSelector: React.FC<TypeSelectorProps> = ({
    drawingType,
    onTypeChange,
    disabled = false,
}) => {
    return (
        <div className="type-selector">
            <div className="selector-buttons">
                <button
                    className={`type-button ${drawingType === 'point' ? 'active' : ''}`}
                    onClick={() => onTypeChange('point')}
                    disabled={disabled}
                >
                    Point
                </button>
                <button
                    className={`type-button ${drawingType === 'line' ? 'active' : ''}`}
                    onClick={() => onTypeChange('line')}
                    disabled={disabled}
                >
                    Line
                </button>
            </div>
        </div>
    );
};