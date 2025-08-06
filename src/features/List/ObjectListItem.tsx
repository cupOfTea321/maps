import React from 'react';
import { MapObjectType } from '@/types';
import './ObjectListItem.css';

interface ObjectListItemProps {
    object: MapObjectType;
    isSelected: boolean;
    onSelect: () => void;
    onDelete: () => void;
}

export const ObjectListItem: React.FC<ObjectListItemProps> = ({
    object,
    isSelected,
    onSelect,
    onDelete,
}) => {
    const formatCoordinates = (coordinates: [number, number] | [number, number][]) => {
        if (object.type === 'point') {
            const [lng, lat] = coordinates as [number, number];
            return `${lng.toFixed(4)}, ${lat.toFixed(4)}`;
        } else {
            return `${(coordinates as [number, number][]).length} points`;
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString();
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    };

    return (
        <div
            className={`object-item ${isSelected ? 'selected' : ''}`}
            onClick={onSelect}
        >
            <div className="object-icon">
                {object.type === 'point' ? '📍' : '📏'}
            </div>

            <div className="object-content">
                <div className="object-header">
                    <span className="object-type">{object.type}</span>
                    <span className="object-id">#{object.id.slice(-6)}</span>
                </div>

                <div className="object-details">
                    <span className="coordinates">
                        {formatCoordinates(object.coordinates)}
                    </span>
                    <span className="created-at">
                        {formatDate(object.createdAt)}
                    </span>
                </div>
            </div>

            <button
                className="delete-button"
                onClick={handleDelete}
                title="Delete object"
            >
                🗑️
            </button>
        </div>
    );
};