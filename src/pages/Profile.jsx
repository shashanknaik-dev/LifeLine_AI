import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, User, Phone, Heart, FileText, Settings, Moon, Sun, Globe, Camera, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from '../AuthContext.jsx';
import { db, storage } from '@/firebase';
import { doc, getDoc, setDoc, deleteField } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { toast } from '@/hooks/use-toast';

const Profile = () => {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingRecord, setIsUploadingRecord] = useState(false);
  const debounceTimeout = useRef(null);
  const fileInputRef = useRef(null);
  const medicalRecordInputRef = useRef(null);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });

  const { theme, setTheme } = useTheme();

  const updateProfile = (field, value) => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    const updatedProfile = { ...profile, [field]: value };
    setProfile(updatedProfile);

    debounceTimeout.current = setTimeout(async () => {
      if (currentUser) {
        try {
          await setDoc(doc(db, "users", currentUser.uid), { [field]: value }, { merge: true });

          // Update public profile if the field is public
          if (profile.publicFields[field]) {
            console.log(`Writing to publicProfiles for field ${field}:`, { [field]: value });
            await setDoc(doc(db, "publicProfiles", currentUser.uid), { [field]: value }, { merge: true });
          } else if (['name', 'bloodGroup'].includes(field) && !profile.publicFields[field]) {
            // If name or bloodGroup is made private, remove it from publicProfiles
            console.log(`Removing from publicProfiles for field ${field}`);
            await setDoc(doc(db, "publicProfiles", currentUser.uid), { [field]: deleteField() }, { merge: true });
          }

          toast({
            title: "Profile Updated",
            description: `Your ${field} has been saved.`,
          });
        } catch (error) {
          console.error("Error updating profile: ", error);
          toast({
            title: "Update Failed",
            description: `Could not save your ${field}.`,
            variant: "destructive",
          });
        }
      }
    }, 1000); // 1-second debounce
  };

  const updateProfileFieldImmediately = async (field, value) => {
    const updatedProfile = { ...profile, [field]: value };
    setProfile(updatedProfile);

    if (currentUser) {
      try {
        await setDoc(doc(db, "users", currentUser.uid), { [field]: value }, { merge: true });

        // Update public profile if the field is public
        if (profile.publicFields[field]) {
          await setDoc(doc(db, "publicProfiles", currentUser.uid), { [field]: value }, { merge: true });
        } else if (field === 'emergencyContacts' && !profile.publicFields.emergencyContacts) {
          // If emergencyContacts is made private, remove it from publicProfiles
          await setDoc(doc(db, "publicProfiles", currentUser.uid), { emergencyContacts: deleteField() }, { merge: true });
        }

        toast({
          title: "Profile Updated",
          description: `Your ${field} has been updated.`,
        });
      } catch (error) {
        console.error("Error updating profile immediately: ", error);
        toast({
          title: "Update Failed",
          description: `Could not update your ${field}.`,
          variant: "destructive",
        });
      }
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const defaultProfile = {
    name: 'John Doe',
    age: '28',
    sex: 'Male',
    bloodGroup: 'O+',
    phone: '',
    photoURL: '',
    emergencyContacts: [
      { name: 'Jane Doe (Spouse)', phone: '+91-9876543211' },
      { name: 'Dr. Smith (Family Doctor)', phone: '+91-9876543212' }
    ],
    medicalRecords: [],
    publicFields: {
      name: false, // Added name to publicFields
      bloodGroup: false,
      allergies: false,
      medicalConditions: false,
      emergencyContacts: false,
    }
  };
  
  useEffect(() => {
    if (currentUser) {
      const docRef = doc(db, "users", currentUser.uid);
      getDoc(docRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const fetchedProfile = docSnap.data();
            // Ensure publicFields exist and are initialized
            const initializedProfile = {
              ...fetchedProfile,
              publicFields: {
                name: fetchedProfile.publicFields?.name || false, // Initialize name
                bloodGroup: fetchedProfile.publicFields?.bloodGroup || false,
                allergies: fetchedProfile.publicFields?.allergies || false,
                medicalConditions: fetchedProfile.publicFields?.medicalConditions || false,
                emergencyContacts: fetchedProfile.publicFields?.emergencyContacts || false,
              }
            };
            setProfile(initializedProfile);
          } else {
            // If no profile, create a default one with initialized publicFields
            const newProfile = {
              ...defaultProfile,
              name: currentUser.displayName || 'New User',
              phone: currentUser.phoneNumber || '',
              publicFields: {
                name: false, // Initialize name for new profile
                bloodGroup: false,
                allergies: false,
                medicalConditions: false,
                emergencyContacts: false,
              }
            };
            setDoc(docRef, newProfile)
              .then(() => setProfile(newProfile))
              .catch(error => {
                console.error("Error creating default profile: ", error);
                toast({
                  title: "Error",
                  description: "Could not create a default profile.",
                  variant: "destructive",
                });
              });
          }
        })
        .catch(error => {
          console.error("Error fetching profile: ", error);
          toast({
            title: "Error",
            description: "Could not fetch your profile.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const handleSaveContact = () => {
    if (newContact.name && newContact.phone) {
      const updatedContacts = [...profile.emergencyContacts, newContact];
      updateProfileFieldImmediately('emergencyContacts', updatedContacts);
      setIsAddContactOpen(false);
      setNewContact({ name: '', phone: '' });
    } else {
      toast({
        title: "Incomplete Information",
        description: "Please enter both name and phone number.",
        variant: "destructive",
      });
    }
  };

  const handleRemoveContact = (indexToRemove) => {
    const updatedContacts = profile.emergencyContacts.filter((_, index) => index !== indexToRemove);
    updateProfileFieldImmediately('emergencyContacts', updatedContacts);
    toast({
      title: "Contact Removed",
      description: "The emergency contact has been removed.",
    });
  };

  const uploadPhoto = () => {
    fileInputRef.current.click();
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file && currentUser) {
      setIsUploading(true);
      toast({
        title: "Uploading Photo...",
        description: "Please wait while we upload your new photo.",
      });

      try {
        const storageRef = ref(storage, `profile-photos/${currentUser.uid}/${file.name}`);
        await uploadBytes(storageRef, file);
        const photoURL = await getDownloadURL(storageRef);

        console.log('Profile before photo update:', profile);
        await updateProfileFieldImmediately('photoURL', photoURL);
        console.log('Profile after photo update:', { ...profile, photoURL });
        
        toast({
          title: "Upload Successful",
          description: "Your profile photo has been updated.",
        });

      } catch (error) {
        console.error("Error uploading photo: ", error);
        toast({
          title: "Upload Failed",
          description: "There was an error uploading your photo.",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleUploadRecordClick = () => {
    medicalRecordInputRef.current.click();
  };

  const handleRecordFileSelect = async (e) => {
    const file = e.target.files[0];
    console.log("handleRecordFileSelect called. Selected file:", file);

    if (!file) {
      console.log("No file selected.");
      return;
    }

    if (!currentUser) {
      console.log("No current user found. Cannot upload record.");
      toast({
        title: "Upload Failed",
        description: "You must be logged in to upload medical records.",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingRecord(true);
    toast({
      title: "Uploading Medical Record...",
      description: "Please wait.",
    });

    try {
      const storageRef = ref(storage, `medical-records/${currentUser.uid}/${file.name}`);
      console.log("Firebase Storage ref:", storageRef.fullPath);
      
      const uploadResult = await uploadBytes(storageRef, file);
      console.log("File uploaded to Firebase Storage:", uploadResult);
      
      const downloadURL = await getDownloadURL(storageRef);
      console.log("Download URL:", downloadURL);

      const newRecord = {
        name: file.name,
        url: downloadURL,
        uploadedAt: new Date().toISOString(),
      };

      const updatedRecords = [...(profile.medicalRecords || []), newRecord];
      console.log('Profile before record update:', profile);
      await updateProfileFieldImmediately('medicalRecords', updatedRecords);
      console.log('Profile after record update:', { ...profile, medicalRecords: updatedRecords });

      toast({
        title: "Record Uploaded",
        description: `${file.name} has been successfully uploaded.`,
      });

    } catch (error) {
      console.error("Error uploading record: ", error);
      toast({
        title: "Upload Failed",
        description: `There was an error uploading your record: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsUploadingRecord(false);
    }
  };

  if (loading) {
    return <Layout><div className="text-center p-10">Loading profile...</div></Layout>;
  }

  if (!currentUser || !profile) {
    return (
      <Layout>
        <div className="text-center p-10">
          <p>Please log in to view your profile.</p>
          <Link to="/login"><Button className="mt-4">Log In</Button></Link>
        </div>
      </Layout>
    );
  }

  const handlePublicFieldChange = async (field, value) => {
    if (currentUser) {
      const updatedPublicFields = {
        ...profile.publicFields,
        [field]: value,
      };
      const updatedProfile = { ...profile, publicFields: updatedPublicFields };
      setProfile(updatedProfile);
      await setDoc(doc(db, "users", currentUser.uid), { publicFields: updatedPublicFields }, { merge: true });

      const publicProfileRef = doc(db, "publicProfiles", currentUser.uid);
      const publicProfileUpdate = {};

      if (value) {
        // If making public, add the field's current value to public profile
        if (field === 'name') publicProfileUpdate.name = profile.name;
        if (field === 'bloodGroup') publicProfileUpdate.bloodGroup = profile.bloodGroup;
        if (field === 'allergies') publicProfileUpdate.allergies = profile.allergies; // Assuming allergies field exists in profile
        if (field === 'medicalConditions') publicProfileUpdate.medicalConditions = profile.medicalConditions; // Assuming medicalConditions field exists in profile
        if (field === 'emergencyContacts') publicProfileUpdate.emergencyContacts = profile.emergencyContacts;
        
        await setDoc(publicProfileRef, publicProfileUpdate, { merge: true });
      } else {
        // If making private, remove the field from public profile
        if (field === 'name') publicProfileUpdate.name = deleteField();
        if (field === 'bloodGroup') publicProfileUpdate.bloodGroup = deleteField();
        if (field === 'allergies') publicProfileUpdate.allergies = deleteField();
        if (field === 'medicalConditions') publicProfileUpdate.medicalConditions = deleteField();
        if (field === 'emergencyContacts') publicProfileUpdate.emergencyContacts = deleteField();

        await setDoc(publicProfileRef, publicProfileUpdate, { merge: true });
      }

      toast({
        title: "Privacy Setting Updated",
        description: `Your ${field} visibility has been set to ${value ? 'public' : 'private'}.`,
      });
    }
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
          <Button variant="outline" size="sm" onClick={logout}>
            Logout
          </Button>
        </div>

        <div className="text-center mb-8">
          <User className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Profile & Settings</h1>
          <p className="text-muted-foreground">Manage your personal information and preferences</p>
        </div>

        {/* Profile Photo */}
        <Card className="mb-6">
          <CardContent className="p-6 text-center">
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileSelect}
              accept="image/*"
            />
            <Avatar className="w-24 h-24 mx-auto mb-4">
              <AvatarImage src={profile.photoURL} />
              <AvatarFallback className="text-2xl bg-gradient-primary text-primary-foreground">
                {profile.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" onClick={uploadPhoto} disabled={isUploading}>
              {isUploading ? 'Uploading...' : <><Camera className="h-4 w-4 mr-2" />Update Photo</>}
            </Button>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => updateProfile('name', e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={profile.age}
                    onChange={(e) => updateProfile('age', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="sex">Sex</Label>
                  <Select value={profile.sex} onValueChange={(value) => updateProfile('sex', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="blood-group">Blood Group</Label>
                  <Select value={profile.bloodGroup} onValueChange={(value) => updateProfile('bloodGroup', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodGroups.map((group) => (
                        <SelectItem key={group} value={group}>{group}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(e) => updateProfile('phone', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contacts */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Phone className="h-5 w-5 mr-2" />
                Emergency Contacts
              </div>
              <Button size="sm" onClick={() => setIsAddContactOpen(true)}>
                Add Contact
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.emergencyContacts.map((contact, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <div className="font-medium">{contact.name}</div>
                  <div className="text-sm text-muted-foreground">{contact.phone}</div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleRemoveContact(index)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Remove contact</span>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Add Emergency Contact Dialog */}
        <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Emergency Contact</DialogTitle>
              <DialogDescription>
                Enter the name and phone number of your emergency contact.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  id="contact-name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="e.g., Jane Doe (Spouse)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Phone Number</Label>
                <Input
                  id="contact-phone"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  placeholder="e.g., +91-9876543210"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddContactOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveContact}>Save Contact</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Public Profile Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              Public Profile Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="public-name">Make Name Public</Label>
              <Switch
                id="public-name"
                checked={profile.publicFields.name}
                onCheckedChange={(checked) => handlePublicFieldChange('name', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="public-blood-group">Make Blood Group Public</Label>
              <Switch
                id="public-blood-group"
                checked={profile.publicFields.bloodGroup}
                onCheckedChange={(checked) => handlePublicFieldChange('bloodGroup', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="public-allergies">Make Allergies Public</Label>
              <Switch
                id="public-allergies"
                checked={profile.publicFields.allergies}
                onCheckedChange={(checked) => handlePublicFieldChange('allergies', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="public-medical-conditions">Make Medical Conditions Public</Label>
              <Switch
                id="public-medical-conditions"
                checked={profile.publicFields.medicalConditions}
                onCheckedChange={(checked) => handlePublicFieldChange('medicalConditions', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="public-emergency-contacts">Make Emergency Contacts Public</Label>
              <Switch
                id="public-emergency-contacts"
                checked={profile.publicFields.emergencyContacts}
                onCheckedChange={(checked) => handlePublicFieldChange('emergencyContacts', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Medical Records */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Medical Records
                </div>
                <Button variant="outline" size="sm" onClick={handleUploadRecordClick} disabled={isUploadingRecord}>
                    <FileText className="h-4 w-4 mr-2" />
                    {isUploadingRecord ? 'Uploading...' : 'Upload Record'}
                </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <input
              type="file"
              ref={medicalRecordInputRef}
              style={{ display: 'none' }}
              onChange={handleRecordFileSelect}
              accept="application/pdf,image/*"
            />
            {profile.medicalRecords && profile.medicalRecords.length > 0 ? (
              <div className="space-y-3">
                {profile.medicalRecords.map((record, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <a href={record.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                      {record.name}
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Heart className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground mb-4">No medical records uploaded</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* App Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              App Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">

            <div>
              <Label htmlFor="theme" className="flex items-center mb-2">
                {theme === 'dark' ? <Moon className="h-4 w-4 mr-2" /> : <Sun className="h-4 w-4 mr-2" />}
                Theme Preference
              </Label>
              <Select value={theme} onValueChange={(value) => setTheme(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light Mode</SelectItem>
                  <SelectItem value="dark">Dark Mode</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Emergency QR Code */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Emergency QR Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Generate a QR code that links to your public emergency profile.
            </p>
            <Link to="/emergency-qr">
              <Button>Generate QR Code</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Profile;