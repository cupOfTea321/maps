import { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';

export function useMapInit(
    containerRef: React.RefObject<HTMLDivElement>
) {
    const mapRef = useRef<maplibregl.Map | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        console.log('🗺️ Initializing map...');

        const map = new maplibregl.Map({
            container: containerRef.current,
            style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
            center: [37.6173, 55.7558],
            zoom: 10,
        });

        map.on('load', () => {
            console.log('✅ Map fully loaded and ready');
            setIsLoaded(true);
        });

        // Убираем избыточные логи - оставляем только критические события
        // map.on('styledata', () => {
        //     console.log('🎨 Map style loaded');
        // });

        // map.on('sourcedata', (e) => {
        //     if (e.isSourceLoaded) {
        //         console.log('📊 Source data loaded:', e.sourceId);
        //     }
        // });

        // map.on('idle', () => {
        //     console.log('💤 Map is idle (all tiles loaded)');
        // });

        map.on('error', (e) => {
            console.error('❌ Map error:', e);
        });

        mapRef.current = map;

        return () => {
            mapRef.current?.remove();
            mapRef.current = null;
            setIsLoaded(false);
        };
    }, [containerRef]);

    return { mapRef, isLoaded };
}
