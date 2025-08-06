import React from 'react';
import { observer } from 'mobx-react-lite';
import { useMapStore } from '@/stores/useMapStore';
import { useDrawingMode } from '@/hooks/useDrawingMode';
import { useObjectSelection } from '@/hooks/useObjectSelection';

import { ObjectList } from './ObjectList';
import { DrawingControls } from './DrawingControls';
import './ListPanel.css';

export const ListPanel: React.FC = observer(() => {
    const mapStore = useMapStore();
    const { isDrawingMode, drawingType } = useDrawingMode();
    const { selectedObjectId, toggleObjectSelection } = useObjectSelection();

    const handleCreateObject = () => {
        mapStore.setDrawingMode(true);
    };

    const handleToggleDrawingMode = (type: 'point' | 'line') => {
        mapStore.setDrawingType(type);
    };

    const handleCancelDrawing = () => {
        mapStore.setDrawingMode(false);
    };

    return (
        <div className={`list-panel ${isDrawingMode ? 'drawing-mode' : ''}`}>
            <div className="panel-header">
                <h2>Objects</h2>
                <span className="object-count">{mapStore.objects.length} objects</span>
            </div>

            <DrawingControls
                isDrawingMode={isDrawingMode}
                drawingType={drawingType}
                onToggleDrawingMode={handleToggleDrawingMode}
                onCreateObject={handleCreateObject}
                onCancelDrawing={handleCancelDrawing}
            />

            <ObjectList
                objects={mapStore.objects}
                selectedObjectId={selectedObjectId}
                onObjectSelect={toggleObjectSelection}
                onObjectDelete={(id) => {
                    mapStore.deleteObject(id);
                }}
            />
        </div>
    );
});