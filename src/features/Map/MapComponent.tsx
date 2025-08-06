import React, { useRef } from 'react';
import { observer } from 'mobx-react-lite';
import { useMapInit } from '@/hooks/useMapInit';
import { useMapLayers } from '@/hooks/useMapLayers';
import { useMapEvents } from '@/hooks/useMapEvents';
import { useDrawingMode } from '@/hooks/useDrawingMode';
import { useMapStore } from '@/stores/useMapStore';
import './MapComponent.css';

export const MapComponent: React.FC = observer(() => {
    // 1) создаём ref и инициализируем карту
    const mapContainer = useRef<HTMLDivElement>(null);
    const { mapRef, isLoaded } = useMapInit(mapContainer);

    // 2) настраиваем источники/слои и реакцию на store.objects
    useMapLayers(mapRef, isLoaded);

    // 3) вешаем click-хэндлеры для рисования/выделения
    useMapEvents(mapRef, isLoaded);

    // 4) получаем состояние для UI
    const { isDrawingMode, drawingType } = useDrawingMode();
    const mapStore = useMapStore();

    return (
        <div className="map-container">
            <div ref={mapContainer} className="map" />
            {isDrawingMode && (
                <div className="drawing-instructions">
                    {drawingType === 'point'
                        ? 'Click to add points (multiple clicks allowed)'
                        : mapStore.drawingState.isDrawing
                            ? `Drawing line: ${mapStore.drawingState.currentCoordinates.length} points added. Press Enter to finish or Escape to cancel.`
                            : 'Click to start drawing a line. Press Enter to finish, Escape to cancel.'
                    }
                </div>
            )}
        </div>
    );
});
