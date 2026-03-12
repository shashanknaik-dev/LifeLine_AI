import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Droplets, Phone, AlertTriangle } from "lucide-react";

const ProfileInfoField = ({ icon: Icon, iconClassName, label, value }) => {
  if (!value) return null;

  return (
    <div className="flex items-center">
      <Icon className={`mr-3 ${iconClassName}`} />
      <div>
        <p className="font-semibold">{label}</p>
        <p>{value}</p>
      </div>
    </div>
  );
};

const PublicProfile = () => {
  const { userId } = useParams();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!userId) {
        setLoading(false);
        setError("No user ID provided.");
        return;
      }
      try {
        setLoading(true);
        const userDocRef = doc(db, "publicProfiles", userId);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          setUserProfile(userDocSnap.data());
        } else {
          setError("User not found.");
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
        setError("Failed to fetch user profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();

    // The isMounted logic is now handled by React's strict mode and proper cleanup.
    // For older React versions or more complex scenarios, an AbortController is the modern approach.
  }, [userId]);

  const getInitials = (name) => {
    if (!name) return "U";
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Skeleton className="h-32 w-32 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-64" />
      </div>
    );
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen"><AlertTriangle className="mr-2" /> {error}</div>;
  }

  return (
    <div className="container mx-auto p-4 pt-10">
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarImage src={userProfile?.photoURL} alt={userProfile?.name} />
              <AvatarFallback>{getInitials(userProfile?.name)}</AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-2xl">{userProfile?.name || "User Profile"}</CardTitle>
          <p className="text-sm text-muted-foreground">This information is provided by the user for emergency purposes.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProfileInfoField
            icon={Droplets}
            iconClassName="text-red-500"
            label="Blood Group"
            value={userProfile?.publicFields?.bloodGroup || userProfile?.bloodGroup}
          />
          {(userProfile?.publicFields?.emergencyContacts || userProfile?.emergencyContacts)?.map((contact) => (
            <ProfileInfoField
              key={contact.phone} // Using phone as key, assuming it's unique
              icon={Phone}
              iconClassName="text-blue-500"
              label={`Emergency Contact ${contact.name ? `(${contact.name})` : ''}`}
              value={contact.phone}
            />
          ))}
          <ProfileInfoField
            icon={AlertTriangle}
            iconClassName="text-yellow-500"
            label="Allergies"
            value={userProfile?.publicFields?.allergies || userProfile?.allergies}
          />
          <ProfileInfoField
            icon={AlertTriangle}
            iconClassName="text-orange-500"
            label="Medical Conditions"
            value={userProfile?.publicFields?.medicalConditions || userProfile?.medicalConditions}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default PublicProfile;