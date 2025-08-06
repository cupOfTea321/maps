import React from 'react';
import { DrawingType } from '@/types';
import './CreateButton.css';

interface CreateButtonProps {
    isDrawingMode: boolean;
    drawingType: DrawingType;
    onCreateClick: () => void;
    onCancelClick: () => void;
}

export const CreateButton: React.FC<CreateButtonProps> = ({
    isDrawingMode,
    drawingType,
    onCreateClick,
    onCancelClick,
}) => {
    return (
        <div className="create-button-section">
            {isDrawingMode && (
                <div className="drawing-status">
                    <div className="status-indicator">
                        <span className="status-dot"></span>
                        <span className="status-text">Drawing mode active</span>
                    </div>
                    <div className="drawing-instructions">
                        {drawingType === 'point'
                            ? 'Click on map to add points'
                            : 'Click to add points, Enter to finish'
                        }
                    </div>
                    <div className="keyboard-hints">
                        ESC - cancel drawing
                        {drawingType === 'line' && ' | ENTER - finish line'}
                    </div>
                </div>
            )}

            <button
                className={`create-button ${isDrawingMode ? 'cancel-mode' : 'create-mode'}`}
                onClick={isDrawingMode ? onCancelClick : onCreateClick}
            >
                {isDrawingMode ? 'Cancel Drawing' : 'Create'}
            </button>
        </div>
    );
};