import { makeAutoObservable, reaction } from 'mobx';
import { MapObjectType, MapPoint, MapLine, DrawingType, DrawingState } from '@/types';
import { generateId } from '@/utils/id';

const STORAGE_KEY = 'map-app-state';

export class MapStore {
    objects: MapObjectType[] = [];
    selectedObjectId: string | null = null;
    isDrawingMode = false;
    drawingType: DrawingType = 'point';
    drawingState: DrawingState = {
        isDrawing: false,
        type: 'point',
        currentCoordinates: [],
    };

    constructor() {
        makeAutoObservable(this);
        this.loadFromStorage();
        this.setupStorageSync();
    }

    private setupStorageSync() {
        reaction(
            () => ({
                objects: this.objects,
                selectedObjectId: this.selectedObjectId,
                drawingState: this.drawingState,
                isDrawingMode: this.isDrawingMode,
                drawingType: this.drawingType,
            }),
            (state) => {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                } catch (error) {
                    console.error('Failed to save state to storage:', error);
                }
            }
        );
    }

    private loadFromStorage() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored) {
                const state = JSON.parse(stored);

                this.objects = state.objects || [];
                this.selectedObjectId = state.selectedObjectId || null;
                this.drawingState = state.drawingState || this.drawingState;
                this.isDrawingMode = state.isDrawingMode || false;
                this.drawingType = state.drawingType || 'point';

                // Принудительно обновляем массив для триггера реактивности
                if (this.objects.length > 0) {
                    this.objects = [...this.objects];
                }
            }
        } catch (error) {
            console.error('Failed to load state from storage:', error);
        }
    }

    get points() {
        return this.objects.filter((obj): obj is MapPoint => obj.type === 'point');
    }

    get lines() {
        return this.objects.filter((obj): obj is MapLine => obj.type === 'line');
    }

    get selectedObject() {
        return this.selectedObjectId
            ? this.objects.find(obj => obj.id === this.selectedObjectId) || null
            : null;
    }

    setDrawingMode(isDrawing: boolean) {
        this.isDrawingMode = isDrawing;
        if (!isDrawing) {
            this.drawingState.isDrawing = false;
            this.drawingState.currentCoordinates = [];
        }
    }

    setDrawingType(type: DrawingType) {
        this.drawingType = type;
        this.drawingState.type = type;
    }

    startDrawing(coordinates: [number, number]) {
        this.drawingState.isDrawing = true;
        this.drawingState.currentCoordinates = [coordinates];
        // Принудительно обновляем массив для MobX реактивности
        this.drawingState.currentCoordinates = [...this.drawingState.currentCoordinates];
    }

    addDrawingPoint(coordinates: [number, number]) {
        if (this.drawingState.isDrawing) {
            this.drawingState.currentCoordinates.push(coordinates);
            // Принудительно обновляем массив для MobX реактивности
            this.drawingState.currentCoordinates = [...this.drawingState.currentCoordinates];
        }
    }

    finishDrawing() {
        if (!this.drawingState.isDrawing || this.drawingState.currentCoordinates.length === 0) {
            return;
        }

        const newObject: MapLine = {
            id: generateId(),
            type: 'line',
            coordinates: this.drawingState.currentCoordinates,
            createdAt: Date.now(),
        };

        this.objects.push(newObject);

        // Принудительное обновление для реактивности
        this.objects = [...this.objects];

        // Сбрасываем состояние рисования
        this.drawingState.isDrawing = false;
        this.drawingState.currentCoordinates = [];
    }

    addPoint(coordinates: [number, number]) {
        const newPoint: MapPoint = {
            id: generateId(),
            type: 'point',
            coordinates,
            createdAt: Date.now(),
        };

        this.objects.push(newPoint);

        // Принудительное обновление для реактивности
        this.objects = [...this.objects];
    }

    addLinePoint(coordinates: [number, number]) {
        if (!this.drawingState.isDrawing) {
            this.startDrawing(coordinates);
        } else {
            this.addDrawingPoint(coordinates);
        }
    }

    finishLineDrawing() {
        if (!this.drawingState.isDrawing || this.drawingState.currentCoordinates.length < 2) {
            return;
        }

        this.finishDrawing();
    }

    // Очистка промежуточного отображения при отмене
    clearDrawingPreview() {
        this.drawingState.isDrawing = false;
        this.drawingState.currentCoordinates = [];
    }

    cancelDrawing() {
        this.clearDrawingPreview();
        // Выходим из режима рисования
        this.isDrawingMode = false;
    }

    selectObject(id: string | null) {
        this.selectedObjectId = id;
    }

    toggleObjectSelection(id: string) {
        if (this.selectedObjectId === id) {
            // Убираем выбор если кликнули на уже выбранный объект
            this.selectedObjectId = null;
        } else {
            // Выбираем новый объект
            this.selectedObjectId = id;
        }
    }

    deleteObject(id: string) {
        const index = this.objects.findIndex(obj => obj.id === id);

        if (index !== -1) {
            this.objects.splice(index, 1);
            // Принудительное обновление для реактивности
            this.objects = [...this.objects];

            // Снимаем выделение если удаляемый объект был выбран
            if (this.selectedObjectId === id) {
                this.selectedObjectId = null;
            }
        }
    }
}