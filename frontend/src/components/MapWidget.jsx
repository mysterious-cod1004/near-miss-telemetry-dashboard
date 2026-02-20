import React, { useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapWidget = ({ title, locations }) => {
    // Center map based on first location or default to somewhere (e.g. US center)
    const center = useMemo(() => {
        if (locations && locations.length > 0) {
            return [locations[0].lat, locations[0].lng];
        }
        return [39.8283, -98.5795]; // Default center
    }, [locations]);

    return (
        <div className="bg-slate-800 p-4 rounded-xl shadow-lg flex flex-col h-96 col-span-1 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">{title}</h3>
            <div className="flex-1 w-full rounded-lg overflow-hidden">
                <MapContainer center={center} zoom={4} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />
                    {locations?.map((loc, idx) => (
                        loc.lat && loc.lng ? (
                            <CircleMarker
                                key={idx}
                                center={[loc.lat, loc.lng]}
                                radius={3}
                                fillColor="#3b82f6"
                                color="#2563eb"
                                weight={1}
                                fillOpacity={0.6}
                            >
                                <Popup>
                                    <div className="text-slate-800">
                                        <strong>Speed:</strong> {loc.speed ? loc.speed.toFixed(2) : 0} mph <br />
                                        <strong>Lat:</strong> {loc.lat.toFixed(4)} <br />
                                        <strong>Lng:</strong> {loc.lng.toFixed(4)}
                                    </div>
                                </Popup>
                            </CircleMarker>
                        ) : null
                    ))}
                </MapContainer>
            </div>
        </div>
    );
};

export default React.memo(MapWidget);
