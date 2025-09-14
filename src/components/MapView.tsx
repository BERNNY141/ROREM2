import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { ServiceProvider } from '../lib/supabase';
import { MapPin, Navigation } from 'lucide-react';

// You'll need to set your Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGV4YW1wbGUifQ.example';

interface MapViewProps {
  userLocation?: { latitude: number; longitude: number };
  serviceProviders: ServiceProvider[];
  selectedProvider?: ServiceProvider;
  onProviderSelect: (provider: ServiceProvider) => void;
  className?: string;
}

const MapView: React.FC<MapViewProps> = ({
  userLocation,
  serviceProviders,
  selectedProvider,
  onProviderSelect,
  className = '',
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const userMarker = useRef<mapboxgl.Marker | null>(null);
  const providerMarkers = useRef<mapboxgl.Marker[]>([]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: userLocation ? [userLocation.longitude, userLocation.latitude] : [-74.006, 40.7128],
      zoom: userLocation ? 13 : 10,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update user location marker
  useEffect(() => {
    if (!map.current || !mapLoaded || !userLocation) return;

    // Remove existing user marker
    if (userMarker.current) {
      userMarker.current.remove();
    }

    // Create user location marker
    const userMarkerElement = document.createElement('div');
    userMarkerElement.className = 'user-location-marker';
    userMarkerElement.innerHTML = `
      <div style="
        width: 20px;
        height: 20px;
        background: #3B82F6;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `;

    userMarker.current = new mapboxgl.Marker(userMarkerElement)
      .setLngLat([userLocation.longitude, userLocation.latitude])
      .addTo(map.current);

    // Center map on user location
    map.current.flyTo({
      center: [userLocation.longitude, userLocation.latitude],
      zoom: 13,
    });
  }, [userLocation, mapLoaded]);

  // Update service provider markers
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove existing provider markers
    providerMarkers.current.forEach(marker => marker.remove());
    providerMarkers.current = [];

    // Add service provider markers
    serviceProviders.forEach(provider => {
      const [longitude, latitude] = provider.location.coordinates;
      
      const markerElement = document.createElement('div');
      markerElement.className = 'provider-marker';
      markerElement.innerHTML = `
        <div style="
          width: 32px;
          height: 32px;
          background: ${selectedProvider?.id === provider.id ? '#DC2626' : '#16A34A'};
          border: 2px solid white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          transition: all 0.2s;
        ">
          <svg width="16" height="16" fill="white" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
      `;

      markerElement.addEventListener('click', () => {
        onProviderSelect(provider);
      });

      const marker = new mapboxgl.Marker(markerElement)
        .setLngLat([longitude, latitude])
        .addTo(map.current!);

      // Add popup with provider info
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div style="padding: 8px;">
          <h3 style="margin: 0 0 4px 0; font-weight: bold; color: #16A34A;">
            ${provider.business_name}
          </h3>
          <p style="margin: 0; font-size: 12px; color: #666;">
            ${provider.address}
          </p>
          <div style="margin-top: 4px; font-size: 12px;">
            <span style="color: #F59E0B;">★</span>
            <span style="color: #666;">${provider.rating.toFixed(1)} (${provider.total_reviews} reviews)</span>
          </div>
        </div>
      `);

      marker.setPopup(popup);
      providerMarkers.current.push(marker);
    });
  }, [serviceProviders, selectedProvider, mapLoaded]);

  if (!mapboxgl.accessToken || mapboxgl.accessToken.includes('example')) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-8">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Map Unavailable</h3>
          <p className="text-gray-500 text-sm">
            Please configure your Mapbox access token to enable the map view.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainer} className="w-full h-full rounded-lg" />
      
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <Navigation className="w-8 h-8 text-green-600 mx-auto mb-2 animate-spin" />
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;