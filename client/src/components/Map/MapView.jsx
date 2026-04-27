import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle drawing route and fitting bounds
const RoutingMachine = ({ pickup, dropoff }) => {
  const map = useMap();
  const [routeLine, setRouteLine] = useState(null);

  useEffect(() => {
    if (!pickup || !dropoff) {
      if (routeLine) {
        map.removeLayer(routeLine);
        setRouteLine(null);
      }
      return;
    }

    const fetchRoute = async () => {
      try {
        // Use Free OSRM API for routing (No API key needed)
        // Ensure inputs are valid numbers to prevent injection
        const pLng = Number(pickup.lng);
        const pLat = Number(pickup.lat);
        const dLng = Number(dropoff.lng);
        const dLat = Number(dropoff.lat);

        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${pLng},${pLat};${dLng},${dLat}?overview=full&geometries=geojson`
        );
        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
          const coordinates = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]); // GeoJSON is [lng, lat], Leaflet is [lat, lng]

          if (routeLine) {
            map.removeLayer(routeLine);
          }

          const polyline = L.polyline(coordinates, { color: 'blue', weight: 4 }).addTo(map);
          setRouteLine(polyline);
          map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        }
      } catch (error) {
        console.error("Error fetching route:", error);
      }
    };

    fetchRoute();

    return () => {
      if (routeLine) map.removeLayer(routeLine);
    };
  }, [pickup, dropoff, map]);

  return null;
};

export const MapView = ({ pickup, dropoff, className = "h-96 w-full rounded-lg shadow-md" }) => {
  // Default center (San Francisco roughly)
  const defaultCenter = [37.7749, -122.4194];
  
  // Determine center based on available points
  const center = pickup ? [pickup.lat, pickup.lng] : defaultCenter;

  return (
    <MapContainer center={center} zoom={13} className={className} scrollWheelZoom={true}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {pickup && (
        <Marker position={[pickup.lat, pickup.lng]}>
          <Popup>Pickup: {pickup.address}</Popup>
        </Marker>
      )}
      
      {dropoff && (
        <Marker position={[dropoff.lat, dropoff.lng]}>
          <Popup>Dropoff: {dropoff.address}</Popup>
        </Marker>
      )}

      <RoutingMachine pickup={pickup} dropoff={dropoff} />
    </MapContainer>
  );
};
