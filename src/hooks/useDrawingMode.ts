import { useCallback, useEffect } from 'react';
import { useMapStore } from '@/stores/useMapStore';
import { DrawingType } from '@/types';

export const useDrawingMode = () => {
    const mapStore = useMapStore();

    const enableDrawingMode = useCallback((type: DrawingType) => {
        mapStore.setDrawingType(type);
        mapStore.setDrawingMode(true);
    }, [mapStore]);

    const disableDrawingMode = useCallback(() => {
        mapStore.setDrawingMode(false);
    }, [mapStore]);

    const toggleDrawingMode = useCallback((type: DrawingType) => {
        if (mapStore.isDrawingMode && mapStore.drawingType === type) {
            disableDrawingMode();
        } else {
            enableDrawingMode(type);
        }
    }, [mapStore.isDrawingMode, mapStore.drawingType, enableDrawingMode, disableDrawingMode]);

    // Обработка клавиш
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                disableDrawingMode();
            } else if (event.key === 'Enter' && mapStore.drawingState.isDrawing) {
                mapStore.finishDrawing();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [mapStore, disableDrawingMode]);

    return {
        isDrawingMode: mapStore.isDrawingMode,
        drawingType: mapStore.drawingType,
        isDrawing: mapStore.drawingState.isDrawing,
        enableDrawingMode,
        disableDrawingMode,
        toggleDrawingMode,
    };
}; 