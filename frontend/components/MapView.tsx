import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { DealFeatureCollection } from '../types';
import L from 'leaflet';
import { translations, Language } from '../i18n';

// Fix Leaflet's default icon path issues in some bundlers
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewProps {
  data: DealFeatureCollection | null;
  userLocation: { latitude: number; longitude: number } | null;
  language: Language;
}

// Component to recenter map when user location changes
const RecenterMap = ({ lat, lng }: { lat: number, lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const MapView: React.FC<MapViewProps> = ({ data, userLocation, language }) => {
  const t = translations[language];

  if (!userLocation) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-100 text-slate-500">
        {t.waitingForLocation}
      </div>
    );
  }

  return (
    <div className="flex-1 h-full w-full relative z-0">
      <MapContainer 
        center={[userLocation.latitude, userLocation.longitude]} 
        zoom={14} 
        scrollWheelZoom={true}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <RecenterMap lat={userLocation.latitude} lng={userLocation.longitude} />

        {/* User Location Marker */}
        <Marker 
          position={[userLocation.latitude, userLocation.longitude]}
          icon={L.divIcon({
            className: 'bg-transparent',
            html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg pulse-ring"></div>`
          })}
        >
          <Popup>{t.youAreHere}</Popup>
        </Marker>

        {/* Deal Markers */}
        {data?.features.map((deal) => (
          <Marker 
            key={deal.properties.id}
            position={[deal.geometry.coordinates[1], deal.geometry.coordinates[0]]}
          >
            <Popup className="custom-popup">
              <div className="text-center">
                <h3 className="font-bold text-sm">{deal.properties.storeName}</h3>
                <p className="text-rose-600 font-bold">{deal.properties.discountPercentage}% OFF</p>
                <p className="text-xs text-gray-500">{deal.properties.itemDescription}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;