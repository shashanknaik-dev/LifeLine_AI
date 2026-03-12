import { Phone, MapPin, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const EmergencyTransport = () => {
  const services = [
    {
      name: "Ambulance Service – Surathkal, Mangaluru",
      address: "9 13 A5, Mathra Chaya House, Iddya, Katla, Surathkal, Mangaluru, Karnataka 575014",
      phone: "09743324265",
      services: "General ambulance and emergency medical transport"
    },
    {
      name: "Cauvery Ambulance Services – Mangaluru",
      address: "3-53/11, Cauvery Nilaya, Kulai, Gudde Thota Patel House Nagur, Mangaluru, Karnataka 575019",
      phone: "09448117755",
      services: "Patient transportation, emergency and private ambulance services"
    },
    {
      name: "Deeraj Acharya Bokkapatna – Boloor, Mangaluru",
      address: "7 6 738, Ishwar Bhavan Compound, Matadakani Road, Bokkapatna, Boloor, Mangaluru, Karnataka 575006",
      phone: "09880694622",
      services: "Medical transportation"
    },
    {
      name: "Suraksha Ambulance Services",
      location: "DAKSHINA KANN, Pin - 575002, Mangaluru",
      availability: "24/7 emergency services",
      website: true
    },
    {
      name: "Sri Ganesh Ambulance Service",
      location: "Dakshina Kannada, Pin - 575002",
      availability: "24/7, dedicated emergency support",
      website: true
    }
  ];

  const criticalCareServices = [
    "Kripa Emergency Ambulance Service",
    "Swamy Ambulance Service",
    "Sanjeevni Ambulance Service",
    "Life Care Ambulance Services",
    "North 24 Ambulance Service",
    "Ananya Jeeva Raksha 24 X 7 Ambulance Service"
  ];

  const governmentServices = [
    { taluk: "Mangaluru Taluk", phone: "7483035127" },
    { taluk: "Bantwal Taluk", phone: "08255-233332" },
    { taluk: "Belthangady Taluk", phone: "08256-232116 / 7259320686" },
    { taluk: "Sullia Taluk", phone: "08257-230479" },
    { taluk: "Puttur Taluk", phone: "9880743008" }
  ];

  const callNumber = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Key Ambulance Services</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {services.map((service, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <h3 className="font-semibold">{service.name}</h3>
              {service.address && <p className="text-sm text-muted-foreground flex items-start"><MapPin className="h-4 w-4 mr-2 mt-1 flex-shrink-0" />{service.address}</p>}
              {service.location && <p className="text-sm text-muted-foreground flex items-start"><MapPin className="h-4 w-4 mr-2 mt-1 flex-shrink-0" />{service.location}</p>}
              {service.services && <p className="text-sm">{service.services}</p>}
              {service.availability && <p className="text-sm font-semibold text-green-600">{service.availability}</p>}
              <div className="flex space-x-2 mt-2">
                {service.phone && <Button size="sm" onClick={() => callNumber(service.phone)}><Phone className="h-4 w-4 mr-2" />Call</Button>}
                {service.website && <Button size="sm" variant="outline"><Globe className="h-4 w-4 mr-2" />Website</Button>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Critical Life Support and ICU Ambulances</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2 text-muted-foreground">For critically ill patients, several ICU and Advanced Life Support (ALS) ambulances are available, equipped with ventilators, cardiac monitors, and oxygen support.</p>
          <ul className="list-disc list-inside space-y-1">
            {criticalCareServices.map(s => <li key={s}>{s}</li>)}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Government 108/AROGYA Ambulances</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-2 text-muted-foreground">108 Ambulance Service & Arogya Kavacha Ambulances operate across Dakshina Kannada. Alternative numbers for urgent requests by taluk:</p>
          <div className="space-y-2">
            {governmentServices.map(s => (
              <div key={s.taluk} className="flex justify-between items-center p-2 border rounded-lg">
                <span>{s.taluk}</span>
                <Button size="sm" onClick={() => callNumber(s.phone)}><Phone className="h-4 w-4 mr-2" />{s.phone}</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmergencyTransport;