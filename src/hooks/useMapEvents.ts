import { useEffect } from 'react';
import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { useMapStore } from '@/stores/useMapStore';
import { useDrawingMode } from '@/hooks/useDrawingMode';
import { useObjectSelection } from '@/hooks/useObjectSelection';

export function useMapEvents(
    mapRef: React.RefObject<MapLibreMap | null>,
    isLoaded: boolean
) {
    const mapStore = useMapStore();
    const { isDrawingMode, drawingType } = useDrawingMode();
    const { toggleObjectSelection } = useObjectSelection();

    useEffect(() => {
        const map = mapRef.current;
        if (!map || !isLoaded) {
            return;
        }

        const onClick = (ev: MapMouseEvent) => {
            const coords: [number, number] = [ev.lngLat.lng, ev.lngLat.lat];
            if (isDrawingMode) {
                if (drawingType === 'point') {
                    mapStore.addPoint(coords);
                } else {
                    mapStore.addLinePoint(coords);
                }
            } else {
                const features = map.queryRenderedFeatures(ev.point, {
                    layers: ['points-layer', 'lines-layer']
                });
                if (features.length) {
                    const id = features[0].properties?.id as string;
                    toggleObjectSelection(id);
                }
            }
        };

        // Обработка клавиатуры для завершения рисования линий
        const onKeyDown = (ev: KeyboardEvent) => {
            if (!isDrawingMode) return;

            if (ev.key === 'Enter' && drawingType === 'line') {
                ev.preventDefault();
                mapStore.finishLineDrawing();
            } else if (ev.key === 'Escape') {
                ev.preventDefault();
                mapStore.cancelDrawing();
            }
        };

        map.on('click', onClick);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            map.off('click', onClick);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [mapRef, isLoaded, isDrawingMode, drawingType, mapStore, toggleObjectSelection]);
}
