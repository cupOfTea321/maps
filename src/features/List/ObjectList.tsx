import React from 'react';
import { MapObjectType } from '@/types';
import { ObjectListItem } from './ObjectListItem';
import './ObjectList.css';

interface ObjectListProps {
    objects: MapObjectType[];
    selectedObjectId: string | null;
    onObjectSelect: (id: string) => void;
    onObjectDelete: (id: string) => void;
}

export const ObjectList: React.FC<ObjectListProps> = ({
    objects,
    selectedObjectId,
    onObjectSelect,
    onObjectDelete,
}) => {
    if (objects.length === 0) {
        return (
            <div className="object-list empty">
                <div className="empty-state">
                    <p>No objects yet</p>
                    <p className="hint">Use the controls above to create points or lines</p>
                </div>
            </div>
        );
    }

    return (
        <div className="object-list">
            {objects.map((object) => (
                <ObjectListItem
                    key={object.id}
                    object={object}
                    isSelected={object.id === selectedObjectId}
                    onSelect={() => onObjectSelect(object.id)}
                    onDelete={() => onObjectDelete(object.id)}
                />
            ))}
        </div>
    );
};