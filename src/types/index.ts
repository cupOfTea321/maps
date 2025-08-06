export type DrawingType = 'point' | 'line';

export interface BaseMapObject {
    id: string;
    createdAt: number;
}

export interface MapPoint extends BaseMapObject {
    type: 'point';
    coordinates: [number, number];
}

export interface MapLine extends BaseMapObject {
    type: 'line';
    coordinates: [number, number][];
}

export type MapObjectType = MapPoint | MapLine;

export interface DrawingState {
    isDrawing: boolean;
    type: DrawingType;
    currentCoordinates: [number, number][];
}