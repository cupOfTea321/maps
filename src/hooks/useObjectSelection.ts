import { useCallback } from 'react';
import { useMapStore } from '@/stores/useMapStore';

export const useObjectSelection = () => {
    const mapStore = useMapStore();

    const selectObject = useCallback((id: string | null) => {
        mapStore.selectObject(id);
    }, [mapStore]);

    const toggleObjectSelection = useCallback((id: string) => {
        mapStore.toggleObjectSelection(id);
    }, [mapStore]);

    const clearSelection = useCallback(() => {
        mapStore.selectObject(null);
    }, [mapStore]);

    return {
        selectedObjectId: mapStore.selectedObjectId,
        selectedObject: mapStore.selectedObject,
        selectObject,
        toggleObjectSelection,
        clearSelection,
    };
}; 