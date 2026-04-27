import { useState, useEffect } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

export const LocationSearch = ({ placeholder, onLocationSelect, value }) => {
  const [query, setQuery] = useState(value?.address || '');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    // If the value changes from outside, update the input
    if (value?.address && value.address !== query) {
      setQuery(value.address);
    }
  }, [value]);

  useEffect(() => {
    const fetchLocations = async () => {
      if (!debouncedQuery || debouncedQuery.length < 3) {
        setResults([]);
        return;
      }
      
      // Don't search if the query is exactly what we just selected
      if (value?.address === debouncedQuery) {
        return;
      }

      setIsLoading(true);
      try {
        // Free Nominatim API (OpenStreetMap)
        const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
          params: {
            q: debouncedQuery,
            format: 'json',
            addressdetails: 1,
            limit: 5
          }
        });
        setResults(response.data);
        setIsOpen(true);
      } catch (error) {
        console.error("Error fetching locations", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocations();
  }, [debouncedQuery]);

  const handleSelect = (item) => {
    const location = {
      address: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon)
    };
    setQuery(item.display_name);
    setIsOpen(false);
    onLocationSelect(location);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // Reverse geocode to get the address
          const { latitude, longitude } = position.coords;
          const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
            params: {
              lat: latitude,
              lon: longitude,
              format: 'json'
            }
          });
          
          if (response.data) {
            handleSelect(response.data);
          }
        } catch (error) {
          console.error("Error reverse geocoding:", error);
          alert("Could not determine your address.");
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        setIsLoading(false);
        console.error("Geolocation error:", error);
        alert("Please allow location permissions to auto-detect.");
      }
    );
  };

  return (
    <div className="relative">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!isOpen && e.target.value.length >= 3) setIsOpen(true);
            }}
            onFocus={() => {
              if (results.length > 0) setIsOpen(true);
            }}
            className="pl-9 h-12 text-base shadow-sm"
          />
          {isLoading && (
            <div className="absolute right-3 top-4">
              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>
        <Button 
          type="button" 
          variant="outline" 
          size="icon" 
          className="h-12 w-12 flex-shrink-0"
          onClick={handleDetectLocation}
          title="Use current location"
        >
          <MapPin className="h-5 w-5" />
        </Button>
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-md border shadow-lg max-h-60 overflow-auto">
          {results.map((item) => (
            <div
              key={item.place_id}
              className="flex items-start p-3 hover:bg-zinc-100 cursor-pointer border-b last:border-0"
              onClick={() => handleSelect(item)}
            >
              <MapPin className="w-4 h-4 mt-1 mr-3 text-muted-foreground flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium truncate">{item.display_name.split(',')[0]}</p>
                <p className="text-muted-foreground text-xs line-clamp-1">{item.display_name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </div>
  );
};
