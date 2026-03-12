import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Hospital, Heart, Pill, Shield, Car, Phone, Navigation, User, Building, X, Loader2, Ambulance } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import FeatureCard from '@/components/FeatureCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { MapContainer, TileLayer, Marker, Popup, useMap, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon issue with webpack
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

const Nearby = () => {
  const [selectedService, setSelectedService] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState(false);
  const [places, setPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const getUserLocation = () => {
    setLoading(true);
    setLocationError(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLoading(false);
        },
        (error) => {
          console.error("Error getting user location:", error);
          toast({
            title: "Location Error",
            description: "Could not retrieve your location. Please ensure location services are enabled and grant permission.",
            variant: "destructive",
          });
          setLoading(false);
          setLocationError(true);
        }
      );
    } else {
      toast({
        title: "Location Error",
        description: "Geolocation is not supported by this browser.",
        variant: "destructive",
      });
      setLoading(false);
      setLocationError(true);
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  // Helper function to calculate distance between two lat/lng points
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  const services = [
    {
      icon: Hospital,
      title: "Hospitals",
      description: "Emergency rooms and medical facilities",
      category: "hospital"
    },
    {
      icon: Heart,
      title: "Blood Banks",
      description: "Blood donation and storage centers",
      category: "blood-bank"
    },
    {
      icon: Pill,
      title: "Pharmacies",
      description: "24/7 medicine and medical supplies",
      category: "pharmacy"
    },
    {
      icon: Shield,
      title: "Police Stations",
      description: "Law enforcement and emergency services",
      category: "police"
    },
    {
      icon: Ambulance,
      title: "Emergency Transport",
      description: "Ambulance and paramedic services",
      category: "emergency-transport"
    },
    {
      icon: Car,
      title: "Taxi Transport",
      description: "Local taxi and ride-sharing services",
      category: "taxi-transport"
    }
  ];

  const categoryToOverpassQuery = (category, lat, lng, radius = 50000) => {
    const tags = {
      hospital: `["amenity"="hospital"]`,
      pharmacy: `["amenity"="pharmacy"]`,
      police: `["amenity"="police"],["building"="police"]`,
      "blood-bank": `["amenity"="blood_bank"],["healthcare"="blood_bank"],["amenity"="blood_donation"]`,
      "emergency-transport": `["emergency"="ambulance_station"],["amenity"="ambulance_station"],["amenity"="hospital"]["emergency"="yes"]`,
      "taxi-transport": `["amenity"="taxi"]`,
    };

    let queryTag = tags[category] || `["amenity"="${category}"]`;

    // Handle multiple tags for a category
    const queryParts = queryTag.split(',').map(part => `
      node${part}(around:${radius},${lat},${lng});
      way${part}(around:${radius},${lat},${lng});
      relation${part}(around:${radius},${lat},${lng});
    `).join('');

    return `[out:json][timeout:25];(${queryParts});out center;`;
  };

  const fetchNearbyPlaces = async (category) => {
    if (!userLocation) {
      toast({
        title: "Location not available",
        description: "Cannot fetch nearby services without your location.",
        variant: "destructive",
      });
      return;
    }

    setPlacesLoading(true);
    setPlaces([]); // Clear previous results

    const overpassUrl = "https://overpass-api.de/api/interpreter";
    const query = categoryToOverpassQuery(category, userLocation.lat, userLocation.lng);

    try {
      const response = await fetch(overpassUrl, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }

      const data = await response.json();

      const fetchedPlaces = data.elements.map(element => {
        const tags = element.tags || {};
        const location = element.type === 'node' ? { lat: element.lat, lon: element.lon } : { lat: element.center.lat, lon: element.center.lon };
        
        return {
          id: element.id,
          name: tags.name || "Unnamed Place",
          lat: location.lat,
          lng: location.lon,
          phone: tags.phone || tags['contact:phone'] || tags['contact:mobile'] || "Not available",
          address: `${tags['addr:street'] || ''} ${tags['addr:city'] || ''}`.trim() || "Address not available",
          rating: parseFloat(tags.rating) || 3.5, // Mock rating
          emergency: tags.emergency === 'yes',
          distance: getDistance(userLocation.lat, userLocation.lng, location.lat, location.lon),
        };
      }).sort((a, b) => a.distance - b.distance);

      setPlaces(fetchedPlaces);
    } catch (error) {
      console.error("Failed to fetch nearby places:", error);
      toast({
        title: "Failed to Fetch Services",
        description: "Could not load nearby services from the network. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setPlacesLoading(false);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service.category);
    setRoute(null); // Clear route when selecting a new service
    toast({
      title: "Loading Nearby Services",
      description: `Finding ${service.title.toLowerCase()} near you...`,
    });
    fetchNearbyPlaces(service.category);
  };

  const callService = (phone, name) => {
    if (phone && phone !== "Not available") {
      // Clean up the phone number for the tel: link
      const telLink = `tel:${phone.replace(/[\s-()]/g, "")}`;
      window.location.href = telLink;
      toast({
        title: "Opening Dialer",
        description: `Preparing to call ${name}`,
      });
    } else {
      toast({
        title: "Phone Number Unavailable",
        description: `A phone number for ${name} is not available.`,
        variant: "destructive",
      });
    }
  };

  const getDirections = async (place) => {
    if (!userLocation) {
      toast({
        title: "Location Error",
        description: "Your location is not available to get directions.",
        variant: "destructive",
      });
      return;
    }
    
    setRouteLoading(true);
    setRoute(null);
    toast({
      title: "Getting Directions",
      description: `Calculating route to ${place.name}...`,
    });

    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${place.lng},${place.lat}?overview=full&geometries=geojson`;

    try {
      const response = await fetch(osrmUrl);
      const data = await response.json();
      if (data.code !== 'Ok' || !data.routes?.[0]?.geometry) {
        throw new Error("Could not find a route.");
      }
      setRoute(data.routes[0].geometry);
    } catch (error) {
      console.error("Failed to fetch route:", error);
      toast({
        title: "Route Not Found",
        description: "Could not calculate a route to the destination.",
        variant: "destructive",
      });
    } finally {
      setRouteLoading(false);
    }
  };

  const renderPlacesList = () => {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {placesLoading 
              ? `Searching for ${services.find(s => s.category === selectedService)?.title}...`
              : `Nearby ${services.find(s => s.category === selectedService)?.title}`}
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedService('');
              setRoute(null);
            }}
          >
            Show All Services
          </Button>
        </div>
        
        {placesLoading && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Fetching results...</p>
          </div>
        )}

        {!placesLoading && places.length === 0 && <p className="text-muted-foreground text-center py-8">No places found for this category.</p>}

        {!placesLoading && places.map((place, index) => (
          <Card key={index} className="border-l-4 border-l-primary animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">{place.name}</CardTitle>
                  <div className="flex items-center space-x-2 mt-1">
                    <Navigation className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{place.distance !== null ? `${place.distance.toFixed(1)} km` : '...'}</span>
                    {place.emergency && (
                      <Badge variant="destructive" className="text-xs">24/7</Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">★ {place.rating}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground mb-4">{place.address}</p>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => callService(place.phone, place.name)}
                >
                  <Phone className="h-4 w-4 mr-1" />
                  Call
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => getDirections(place)}
                >
                  <Navigation className="h-4 w-4 mr-1" />
                  Directions
                </Button>
              </div>
              {routeLoading && places.find(p => p.id === place.id) && (
                <div className="flex items-center justify-center mt-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Calculating route...
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };
  const MapUpdater = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
      if (center) {
        map.setView(center, zoom);
      }
    }, [center, zoom, map]);
    return null;
  };

  const Route = () => {
    const map = useMap();

    useEffect(() => {
      if (route) {
        const geoJsonLayer = L.geoJSON(route);
        map.fitBounds(geoJsonLayer.getBounds());
      }
    }, [route, map]);

    if (!route) return null;

    return <GeoJSON data={route} style={{ color: '#0d9488', weight: 5 }} />;
  };

  const MapView = () => {
    if (!userLocation) {
      return (
        <Card className="border-primary/20">
          <CardContent className="p-4 text-center">
            <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Waiting for your location to display the map...
            </p>
          </CardContent>
        </Card>
      );
    }

    return (
      <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={13} style={{ height: '400px', width: '100%' }} className="rounded-lg z-0">
        <MapUpdater center={[userLocation.lat, userLocation.lng]} zoom={13} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[userLocation.lat, userLocation.lng]}>
          <Popup>You are here.</Popup>
        </Marker>
        {places.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]}>
            <Popup>{place.name}</Popup>
          </Marker>
        ))}
        <Route />
      </MapContainer>
    );
  };

  return (
    <Layout>
      <div className="px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center text-muted-foreground">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
        </div>

        <div className="text-center mb-8">
          <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Nearby Services</h1>
          <p className="text-muted-foreground">Find emergency services and healthcare facilities around you</p>
        </div>

        <MapView />

        {/* Current Location */}
        <Card className="mb-6 bg-gradient-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Your Current Location</div>
                <div className="text-sm text-muted-foreground">
                  {loading && "Fetching location..."}
                  {userLocation && !loading && `Lat: ${userLocation.lat.toFixed(4)}, Lng: ${userLocation.lng.toFixed(4)}`}
                  {!userLocation && !loading && locationError && (
                    <Button
                      variant="link"
                      className="p-0 h-auto text-destructive"
                      onClick={getUserLocation}>
                      Could not get location. Click to retry.
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services or Places List */}
        {selectedService ? (
          renderPlacesList()
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Select a Service Type</h3>
            {services.map((service, index) => (
              <FeatureCard
                key={index}
                icon={service.icon}
                title={service.title}
                description={service.description}
                onClick={() => handleServiceSelect(service)}
              />
            ))}
          </div>
        )}



        {route && (
          <div className="fixed bottom-4 right-4 z-[1000]">
            <Button
              variant="destructive"
              onClick={() => setRoute(null)}
            >
              <X className="h-4 w-4 mr-2" /> Clear Route
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Nearby;