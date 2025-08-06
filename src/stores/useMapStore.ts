import { MapStore } from './MapStore';

let mapStoreInstance: MapStore | null = null;

export const useMapStore = (): MapStore => {
    if (!mapStoreInstance) {
        mapStoreInstance = new MapStore();
    }
    return mapStoreInstance;
}; 