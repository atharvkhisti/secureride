import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { MapView } from '../components/Map/MapView';
import { sanitizeData } from '../utils/sanitize';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Car, AlertCircle, CheckCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const DriverDashboard = () => {
  const [availableRides, setAvailableRides] = useState([]);
  const [myRides, setMyRides] = useState([]);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('available');

  const fetchRides = async () => {
    try {
      const [availableRes, myRes] = await Promise.all([
        api.get('/driver/available-rides'),
        api.get('/driver/rides')
      ]);
      setAvailableRides(availableRes.data.data);
      setMyRides(myRes.data.data);
    } catch (err) {
      setError('Failed to fetch rides');
    }
  };

  useEffect(() => {
    fetchRides();
    const interval = setInterval(fetchRides, 5000); // Poll for updates more frequently
    return () => clearInterval(interval);
  }, []);

  const handleAcceptRide = async (id) => {
    try {
      await api.patch(`/driver/rides/${id}/accept`);
      await fetchRides();
      setActiveTab('active');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept ride');
    }
  };

  const handleCompleteRide = async (id) => {
    try {
      await api.patch(`/driver/rides/${id}/complete`);
      await fetchRides();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete ride');
    }
  };

  const activeRide = myRides.find(r => r.status === 'accepted' || r.status === 'in_progress');
  const mapData = activeRide || (availableRides.length > 0 ? availableRides[0] : null);

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-72px)] bg-zinc-50 overflow-hidden">
      {/* Left Sidebar: Controls & List */}
      <div className="w-full md:w-[400px] lg:w-[450px] bg-white shadow-[0_0_15px_rgba(0,0,0,0.05)] z-10 flex flex-col h-full overflow-y-auto">
        <div className="p-6 border-b sticky top-0 bg-white z-20">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Driver Console</h1>
          <p className="text-muted-foreground text-sm mb-4">Accept and manage ride requests</p>
          
          {error && (
            <div className="bg-destructive/10 text-destructive p-3 rounded text-sm mb-4 border border-destructive/20 flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="available">Available Requests</TabsTrigger>
              <TabsTrigger value="active">
                My Active Trip 
                {activeRide && <span className="ml-2 h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>}
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="available" className="mt-4">
              {availableRides.length === 0 ? (
                <div className="text-center py-10 border rounded-lg bg-zinc-50 border-dashed">
                  <div className="mx-auto w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center mb-3">
                    <Car size={24} className="text-zinc-400" />
                  </div>
                  <h3 className="text-lg font-medium text-zinc-900">No requests nearby</h3>
                  <p className="text-sm text-zinc-500 mt-1">We'll notify you when a rider requests a trip.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {availableRides.map(ride => (
                    <Card key={ride._id} className="border-t-4 border-t-black">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg">New Request</CardTitle>
                          <Badge className="bg-black">${(ride.fare || 0).toFixed(2)}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{new Date(ride.createdAt).toLocaleTimeString()}</p>
                      </CardHeader>
                      <CardContent className="space-y-3 pb-2">
                        <div className="flex items-start gap-3">
                          <MapPin size={16} className="text-zinc-500 mt-1 flex-shrink-0" />
                          <p className="text-sm line-clamp-2">{sanitizeData(ride.pickup?.address || ride.pickup || 'Unknown')}</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Navigation size={16} className="text-black mt-1 flex-shrink-0" />
                          <p className="text-sm font-medium line-clamp-2">{sanitizeData(ride.dropoff?.address || ride.dropoff || 'Unknown')}</p>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          className="w-full bg-green-600 hover:bg-green-700 text-white" 
                          onClick={() => handleAcceptRide(ride._id)}
                        >
                          Accept Ride
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="active" className="mt-4">
              {!activeRide ? (
                <div className="text-center py-10 border rounded-lg bg-zinc-50 border-dashed">
                  <CheckCircle size={32} className="mx-auto text-green-500 mb-2" />
                  <h3 className="text-lg font-medium text-zinc-900">You're available</h3>
                  <p className="text-sm text-zinc-500 mt-1">Go to Available Requests to accept a ride.</p>
                </div>
              ) : (
                <Card className="border-t-4 border-t-blue-500 shadow-md bg-blue-50/30">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl">Active Trip</CardTitle>
                      <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">En Route</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-white rounded border">
                      <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Pickup</p>
                      <div className="flex items-start gap-2">
                        <MapPin size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">{sanitizeData(activeRide.pickup?.address || activeRide.pickup || 'Unknown')}</p>
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded border">
                      <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Dropoff</p>
                      <div className="flex items-start gap-2">
                        <Navigation size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm font-medium">{sanitizeData(activeRide.dropoff?.address || activeRide.dropoff || 'Unknown')}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center px-1">
                      <span className="font-semibold text-lg">Expected Fare</span>
                      <span className="font-bold text-2xl">${(activeRide.fare || 0).toFixed(2)}</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700" 
                      onClick={() => handleCompleteRide(activeRide._id)}
                    >
                      Mark as Completed
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Right Content: Map */}
      <div className="flex-1 h-[50vh] md:h-full relative bg-zinc-200">
        <MapView 
          pickup={mapData ? mapData.pickup : null} 
          dropoff={mapData ? mapData.dropoff : null} 
          className="absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
};
