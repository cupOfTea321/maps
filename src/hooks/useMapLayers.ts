import { useEffect, useRef, useCallback, useMemo } from 'react';
import type { Map as MapLibreMap, GeoJSONSource } from 'maplibre-gl';
import { useMapStore } from '@/stores/useMapStore';
import { useObjectSelection } from '@/hooks/useObjectSelection';

const POINT_SOURCE = 'points';
const LINE_SOURCE = 'lines';
const DRAWING_SOURCE = 'drawing-preview'; // Для отображения промежуточного рисования

export function useMapLayers(
    mapRef: React.RefObject<MapLibreMap | null>,
    isLoaded: boolean
) {
    const mapStore = useMapStore();
    const { selectedObjectId } = useObjectSelection();
    const initialized = useRef(false);
    const dataForceLoaded = useRef(false);

    // Мемоизируем данные для карты
    const pointFeatures = useMemo(() => mapStore.points.map(p => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: p.coordinates },
        properties: { id: p.id, type: p.type },
    })), [mapStore.points]);

    const lineFeatures = useMemo(() => mapStore.lines.map(l => ({
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: l.coordinates },
        properties: { id: l.id, type: l.type },
    })), [mapStore.lines]);

    // Функция обновления данных на карте
    const updateMapData = useCallback(() => {
        if (!initialized.current || !mapRef.current || !isLoaded) {
            console.log('⚠️ Map not ready for data update:', {
                initialized: initialized.current,
                hasMap: !!mapRef.current,
                isLoaded
            });
            return;
        }

        const map = mapRef.current;

        console.log('📊 Updating map with:', {
            pointsCount: pointFeatures.length,
            linesCount: lineFeatures.length,
            timestamp: Date.now()
        });

        const ptsSrc = map.getSource(POINT_SOURCE) as GeoJSONSource;
        const lnsSrc = map.getSource(LINE_SOURCE) as GeoJSONSource;

        if (ptsSrc && lnsSrc) {
            ptsSrc.setData({ type: 'FeatureCollection', features: pointFeatures });
            lnsSrc.setData({ type: 'FeatureCollection', features: lineFeatures });
            dataForceLoaded.current = true;
            console.log('✅ Map data updated successfully');
        } else {
            console.error('❌ Sources not available:', { ptsSrc: !!ptsSrc, lnsSrc: !!lnsSrc });
        }
    }, [pointFeatures, lineFeatures, isLoaded]);

    // Мемоизируем данные для промежуточного рисования
    const drawingFeatures = useMemo(() => {
        if (!mapStore.drawingState.isDrawing || !mapStore.drawingState.currentCoordinates.length) {
            return [];
        }

        const coords = mapStore.drawingState.currentCoordinates;
        const features = [];

        // Добавляем точки
        coords.forEach((coord, index) => {
            features.push({
                type: 'Feature' as const,
                geometry: { type: 'Point' as const, coordinates: coord },
                properties: { index }
            });
        });

        // Добавляем линию, если точек больше одной
        if (coords.length > 1) {
            features.push({
                type: 'Feature' as const,
                geometry: { type: 'LineString' as const, coordinates: coords },
                properties: { isDrawing: true }
            });
        }


        return features;
    }, [mapStore.drawingState.isDrawing, mapStore.drawingState.currentCoordinates]);

    // Функция обновления промежуточного отображения рисования
    const updateDrawingPreview = useCallback(() => {
        if (!initialized.current || !mapRef.current || !isLoaded) {
            return;
        }

        const map = mapRef.current;
        const drawingSrc = map.getSource(DRAWING_SOURCE) as GeoJSONSource;

        if (!drawingSrc) {
            console.error('❌ Drawing source not available');
            return;
        }

        drawingSrc.setData({ type: 'FeatureCollection', features: drawingFeatures });
    }, [drawingFeatures, isLoaded]);

    // 1) добавляем источники и слои единожды, когда карта загружена
    useEffect(() => {
        const map = mapRef.current;
        if (!map || !isLoaded || initialized.current) {
            console.log('🚫 Map layers init skipped:', {
                hasMap: !!map,
                isLoaded,
                initialized: initialized.current
            });
            return;
        }

        console.log('🗺️ Initializing map layers...');

        try {
            // GeoJSON-источники
            map.addSource(POINT_SOURCE, {
                type: 'geojson',
                data: { type: 'FeatureCollection', features: [] },
            });
            map.addSource(LINE_SOURCE, {
                type: 'geojson',
                data: { type: 'FeatureCollection', features: [] },
            });
            map.addSource(DRAWING_SOURCE, {
                type: 'geojson',
                data: { type: 'FeatureCollection', features: [] },
            });

            // Создаем красивую иконку точки
            const createMarkerIcon = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d')!;
                canvas.width = 32;
                canvas.height = 40;

                // Тень
                ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                ctx.beginPath();
                ctx.ellipse(16, 37, 8, 3, 0, 0, 2 * Math.PI);
                ctx.fill();

                // Основная капля
                ctx.fillStyle = '#007cbf';
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(16, 16, 12, 0, 2 * Math.PI);
                ctx.fill();
                ctx.stroke();

                // Внутренний круг
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(16, 16, 6, 0, 2 * Math.PI);
                ctx.fill();

                // Маленькая точка
                ctx.fillStyle = '#007cbf';
                ctx.beginPath();
                ctx.arc(16, 16, 3, 0, 2 * Math.PI);
                ctx.fill();

                return canvas.toDataURL();
            };

            // Добавляем иконку в карту
            const markerIcon = createMarkerIcon();
            const img = new Image();
            img.onload = () => map.addImage('custom-marker', img);
            img.src = markerIcon;

            // Базовые слои - точки как символы
            map.addLayer({
                id: 'points-layer',
                type: 'symbol',
                source: POINT_SOURCE,
                layout: {
                    'icon-image': 'custom-marker',
                    'icon-size': 1,
                    'icon-anchor': 'bottom',
                    'icon-allow-overlap': true,
                }
            });

            // Красивые линии с градиентом
            map.addLayer({
                id: 'lines-layer',
                type: 'line',
                source: LINE_SOURCE,
                paint: {
                    'line-color': '#007cbf',
                    'line-width': 4,
                    'line-opacity': 0.8,
                },
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round'
                }
            });

            // Создаем выделенную иконку
            const createSelectedMarkerIcon = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d')!;
                canvas.width = 40;
                canvas.height = 48;

                // Тень
                ctx.fillStyle = 'rgba(255, 68, 68, 0.3)';
                ctx.beginPath();
                ctx.ellipse(20, 44, 10, 4, 0, 0, 2 * Math.PI);
                ctx.fill();

                // Анимированное кольцо
                ctx.strokeStyle = '#ff4444';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(20, 20, 16, 0, 2 * Math.PI);
                ctx.stroke();

                // Основная капля
                ctx.fillStyle = '#ff4444';
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(20, 20, 12, 0, 2 * Math.PI);
                ctx.fill();
                ctx.stroke();

                // Внутренний круг
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(20, 20, 6, 0, 2 * Math.PI);
                ctx.fill();

                // Центральная точка
                ctx.fillStyle = '#ff4444';
                ctx.beginPath();
                ctx.arc(20, 20, 3, 0, 2 * Math.PI);
                ctx.fill();

                return canvas.toDataURL();
            };

            // Добавляем выделенную иконку
            const selectedMarkerIcon = createSelectedMarkerIcon();
            const selectedImg = new Image();
            selectedImg.onload = () => map.addImage('selected-marker', selectedImg);
            selectedImg.src = selectedMarkerIcon;

            // Слои выбора - выделенные точки
            map.addLayer({
                id: 'selected-points-layer',
                type: 'symbol',
                source: POINT_SOURCE,
                layout: {
                    'icon-image': 'selected-marker',
                    'icon-size': 1,
                    'icon-anchor': 'bottom',
                    'icon-allow-overlap': true,
                },
                filter: ['==', ['get', 'id'], ''] as any
            });

            // Выделенные линии с эффектом свечения
            map.addLayer({
                id: 'selected-lines-layer',
                type: 'line',
                source: LINE_SOURCE,
                paint: {
                    'line-color': '#ff4444',
                    'line-width': 8,
                    'line-opacity': 0.9,
                },
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round'
                },
                filter: ['==', ['get', 'id'], ''] as any
            });

            // Слой для промежуточного отображения рисуемой линии
            map.addLayer({
                id: 'drawing-preview-points',
                type: 'circle',
                source: DRAWING_SOURCE,
                paint: {
                    'circle-radius': 6,
                    'circle-color': '#2196F3',
                    'circle-stroke-width': 2,
                    'circle-stroke-color': '#ffffff',
                    'circle-opacity': 0.8
                },
                filter: ['==', ['geometry-type'], 'Point'] as any
            });

            map.addLayer({
                id: 'drawing-preview-line',
                type: 'line',
                source: DRAWING_SOURCE,
                paint: {
                    'line-color': '#2196F3',
                    'line-width': 3,
                    'line-opacity': 0.8,
                    'line-dasharray': [3, 3] // Пунктирная линия
                },
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round'
                },
                filter: ['==', ['geometry-type'], 'LineString'] as any
            });

            console.log('✅ Map layers initialized successfully');
            initialized.current = true;

        } catch (error) {
            console.error('❌ Error initializing layers:', error);
        }
    }, [mapRef, isLoaded, mapStore]);

    // 2) Принудительная загрузка данных ТОЛЬКО ОДИН РАЗ после инициализации слоев
    useEffect(() => {
        if (!initialized.current || !mapRef.current || !isLoaded) {
            return;
        }

        console.log('🚀 Force initial data load after layer initialization');

        const map = mapRef.current;
        let hasLoaded = false;

        // Одноразовая загрузка данных
        const forceLoadData = () => {
            if (hasLoaded) {
                console.log('⚠️ Data already loaded, skipping');
                return;
            }

            console.log('💪 Attempting forced data load, attempt at:', Date.now());
            updateMapData();
            hasLoaded = true;
        };

        // Ждём событие 'idle' - полная загрузка карты, но только один раз
        const onMapIdle = () => {
            if (!hasLoaded) {
                console.log('💤 Map idle event fired, forcing data load');
                forceLoadData();
                // Отписываемся сразу после первой загрузки
                map.off('idle', onMapIdle);
            }
        };

        // Слушаем события готовности карты
        map.on('idle', onMapIdle);

        // Также запускаем немедленно с задержкой
        const timeoutId = setTimeout(forceLoadData, 100);

        return () => {
            map.off('idle', onMapIdle);
            clearTimeout(timeoutId);
        };
    }, [initialized.current, mapStore.objects.length]); // убираем updateMapData из зависимостей

    // 4) Реактивное обновление при изменении объектов (только если карта готова)
    useEffect(() => {
        if (!initialized.current) {
            return; // Не обновляем пока карта не инициализирована
        }

        console.log('🔄 Data update triggered by objects change:', mapStore.objects.length);

        // Сбрасываем флаг при новых изменениях
        dataForceLoaded.current = false;
        updateMapData();
    }, [pointFeatures, lineFeatures, updateMapData]);

    // 5) обновление фильтров выделения
    useEffect(() => {
        if (!initialized.current || !mapRef.current || !isLoaded) return;

        const map = mapRef.current;
        const filter = selectedObjectId ? ['==', ['get', 'id'], selectedObjectId] as any : ['==', ['get', 'id'], ''] as any;

        console.log('🎯 Updating selection:', { selectedObjectId, filter });

        try {
            map.setFilter('selected-points-layer', filter);
            map.setFilter('selected-lines-layer', filter);
            console.log('✅ Selection filters updated');
        } catch (error) {
            console.error('❌ Error updating selection filters:', error);
        }
    }, [selectedObjectId]);

    // 6) обновление промежуточного отображения рисования
    useEffect(() => {
        updateDrawingPreview();
    }, [updateDrawingPreview]);
}
