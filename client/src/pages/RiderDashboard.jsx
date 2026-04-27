import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { MapView } from '../components/Map/MapView';
import { LocationSearch } from '../components/Map/LocationSearch';
import { sanitizeData } from '../utils/sanitize';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Clock, ShieldCheck, Car } from 'lucide-react';

export const RiderDashboard = () => {
  const [rides, setRides] = useState([]);
  const [pickup, setPickup] = useState(null);
  const [dropoff, setDropoff] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fetchMyRides = async () => {
    try {
      const { data } = await api.get('/rider/rides');
      setRides(data.data);
    } catch (err) {
      setError('Failed to fetch rides');
    }
  };

  useEffect(() => {
    fetchMyRides();
    const interval = setInterval(fetchMyRides, 10000); // Poll for updates
    return () => clearInterval(interval);
  }, []);

  const handleBookRide = async (e) => {
    e.preventDefault();
    if (!pickup || !dropoff) {
      setError('Please select both pickup and dropoff locations from the search results.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      await api.post('/rider/rides', { pickup, dropoff });
      await fetchMyRides();
      setPickup(null);
      setDropoff(null);
    } catch (err) {
      if (err.response?.data?.details) {
        setError(err.response.data.details.join(', '));
      } else {
        setError(err.response?.data?.error || 'Failed to book ride');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelRide = async (id) => {
    try {
      await api.patch(`/rider/rides/${id}/cancel`);
      await fetchMyRides();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel ride');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'requested': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Looking for driver</Badge>;
      case 'accepted': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Driver on the way</Badge>;
      case 'in_progress': return <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">En route</Badge>;
      case 'completed': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
      case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // The active ride is the one that's currently ongoing
  const activeRide = rides.find(r => ['requested', 'accepted', 'in_progress'].includes(r.status));
  const pastRides = rides.filter(r => ['completed', 'cancelled'].includes(r.status));

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-72px)] bg-zinc-50 overflow-hidden">
      {/* Left Sidebar: Controls & History */}
      <div className="w-full md:w-[400px] lg:w-[450px] bg-white shadow-[0_0_15px_rgba(0,0,0,0.05)] z-10 flex flex-col h-full overflow-y-auto">
        
        {/* Booking Form (Only show if no active ride) */}
        {!activeRide ? (
          <div className="p-6 border-b">
            <h1 className="text-3xl font-bold mb-6 tracking-tight">Get a ride</h1>
            
            {error && (
              <div className="bg-destructive/10 text-destructive p-3 rounded text-sm mb-4 border border-destructive/20">
                {error}
              </div>
            )}
            
            <form onSubmit={handleBookRide} className="space-y-4 relative">
              <div className="absolute left-[23px] top-[40px] bottom-[50px] w-0.5 bg-zinc-200 z-0"></div>
              
              <div className="space-y-1 relative z-10 bg-white">
                <LocationSearch 
                  placeholder="Enter pickup location" 
                  value={pickup}
                  onLocationSelect={setPickup} 
                />
              </div>
              
              <div className="space-y-1 relative z-10 bg-white">
                <LocationSearch 
                  placeholder="Where to?" 
                  value={dropoff}
                  onLocationSelect={setDropoff} 
                />
              </div>

              {pickup && dropoff && (
                <div className="p-4 bg-zinc-50 border rounded-lg mt-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Car className="text-black" />
                    <div>
                      <p className="font-semibold text-sm">SecureRideX</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock size={12} /> ~15 min away
                      </p>
                    </div>
                  </div>
                  <div className="text-lg font-bold">
                    {/* Mock fare estimation client-side for UX */}
                    ${(5 + Math.sqrt(Math.pow(pickup.lat - dropoff.lat, 2) + Math.pow(pickup.lng - dropoff.lng, 2)) * 100).toFixed(2)}
                  </div>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-semibold bg-black text-white hover:bg-zinc-800 rounded-lg mt-4"
                disabled={isLoading || !pickup || !dropoff}
              >
                {isLoading ? 'Requesting...' : 'Request SecureRide'}
              </Button>
              
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
                <ShieldCheck size={14} className="text-green-500" />
                <span>Encrypted trip data & secure driver matching</span>
              </div>
            </form>
          </div>
        ) : (
          /* Active Ride Display */
          <div className="p-6 border-b bg-blue-50/30">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              Current Trip
            </h2>
            <Card className="border-blue-200 shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">SecureRideX</CardTitle>
                  {getStatusBadge(activeRide.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-blue-500 mt-1" />
                  <p className="text-sm">{sanitizeData(activeRide.pickup?.address || activeRide.pickup || 'Unknown')}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Navigation size={16} className="text-red-500 mt-1" />
                  <p className="text-sm font-medium">{sanitizeData(activeRide.dropoff?.address || activeRide.dropoff || 'Unknown')}</p>
                </div>
                <div className="pt-2 mt-2 border-t flex justify-between items-center">
                  <div className="text-sm font-semibold">Fare: ${(activeRide.fare || 0).toFixed(2)}</div>
                  {activeRide.status === 'requested' && (
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => handleCancelRide(activeRide._id)}
                    >
                      Cancel Request
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Ride History */}
        <div className="flex-1 p-6 overflow-y-auto">
          <h2 className="text-lg font-bold mb-4 text-zinc-800">Past Rides</h2>
          {pastRides.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <Car size={32} className="mx-auto mb-2 opacity-20" />
              <p className="text-sm">No past rides yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pastRides.map(ride => (
                <div key={ride._id} className="p-3 border rounded-lg hover:bg-zinc-50 transition-colors">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      {new Date(ride.createdAt).toLocaleDateString()}
                    </span>
                    {getStatusBadge(ride.status)}
                  </div>
                  <div className="text-sm font-medium truncate mb-1">
                    To: {sanitizeData(ride.dropoff?.address || ride.dropoff || 'Unknown')}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ${(ride.fare || 0).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Content: Map */}
      <div className="flex-1 h-[50vh] md:h-full relative bg-zinc-200 z-0">
        <MapView 
          pickup={activeRide ? activeRide.pickup : pickup} 
          dropoff={activeRide ? activeRide.dropoff : dropoff} 
          className="absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
};
