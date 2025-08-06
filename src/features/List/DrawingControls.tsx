import React from 'react';
import { DrawingType } from '@/types';
import './DrawingControls.css';

interface DrawingControlsProps {
    isDrawingMode: boolean;
    drawingType: DrawingType;
    onToggleDrawingMode: (type: DrawingType) => void;
    onCreateObject: () => void;
    onCancelDrawing: () => void;
}

export const DrawingControls: React.FC<DrawingControlsProps> = ({
    isDrawingMode,
    drawingType,
    onToggleDrawingMode,
    onCreateObject,
    onCancelDrawing,
}) => {
    return (
        <div className="drawing-controls">
            <div className="control-section">
                <h3>Drawing Type</h3>
                <div className="button-group">
                    <button
                        className={`type-button ${drawingType === 'point' ? 'active' : ''}`}
                        onClick={() => onToggleDrawingMode('point')}
                        disabled={isDrawingMode}
                    >
                        Point
                    </button>
                    <button
                        className={`type-button ${drawingType === 'line' ? 'active' : ''}`}
                        onClick={() => onToggleDrawingMode('line')}
                        disabled={isDrawingMode}
                    >
                        Line
                    </button>
                </div>
            </div>

            <div className="control-section">
                <button
                    className="create-button"
                    onClick={onCreateObject}
                    disabled={isDrawingMode}
                >
                    Start Drawing {drawingType === 'point' ? 'Points' : 'Lines'}
                </button>
                <button
                    className="cancel-button"
                    onClick={onCancelDrawing}
                    disabled={!isDrawingMode}
                >
                    Cancel Drawing
                </button>
            </div>

            {isDrawingMode && (
                <div className="drawing-info">
                    <p>🎯 Drawing mode is active</p>
                    <p className="instructions">
                        {drawingType === 'point'
                            ? 'Click on the map to add points (multiple clicks allowed)'
                            : 'Click on the map to add line points. Press Enter to finish the line, Esc to cancel.'
                        }
                    </p>
                    <p className="keyboard-hint">⌨️ Enter = finish line, Esc = cancel</p>
                </div>
            )}
        </div>
    );
};