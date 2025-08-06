import React from 'react';
import { observer } from 'mobx-react-lite';
import { MapComponent } from '@/features/Map/MapComponent';
import { ListPanel } from '@/features/List/ListPanel';
import { useMapStore } from '@/stores/useMapStore';
import './App.css';

const App: React.FC = () => {
    const mapStore = useMapStore();

    return (
        <div className="app">
            <div className="app-header">
                <h1>Maps App</h1>
                <div className="drawing-mode-indicator">
                    {mapStore.isDrawingMode && (
                        <span className="drawing-mode-badge">
                            Drawing Mode: {mapStore.drawingType}
                        </span>
                    )}
                </div>
            </div>
            <div className="app-content">
                <ListPanel />
                <MapComponent />
            </div>
        </div>
    );
};

export default observer(App); 