import React from 'react';
import MapView, { Marker } from 'react-native-maps';

export default function NativeMap({ 
    userLat, 
    userLng, 
    partnerLat, 
    partnerLng 
}: { 
    userLat: number; 
    userLng: number; 
    partnerLat?: number; 
    partnerLng?: number;
}) {
  const mapRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (mapRef.current && partnerLat && partnerLng) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: userLat, longitude: userLng },
          { latitude: partnerLat, longitude: partnerLng },
        ],
        { edgePadding: { top: 50, right: 50, bottom: 50, left: 50 }, animated: true }
      );
    }
  }, [userLat, userLng, partnerLat, partnerLng]);

  return (
    <MapView
      ref={mapRef}
      style={{ flex: 1 }}
      initialRegion={{
        latitude: userLat || 19.0760, // Fallback to Mumbai if unset
        longitude: userLng || 72.8777,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    >
      {userLat && userLng && (
        <Marker coordinate={{ latitude: userLat, longitude: userLng }} pinColor="red" title="User Location" />
      )}
      {partnerLat && partnerLng && (
        <Marker coordinate={{ latitude: partnerLat, longitude: partnerLng }} pinColor="blue" title="Your Location" />
      )}
    </MapView>
  );
}
