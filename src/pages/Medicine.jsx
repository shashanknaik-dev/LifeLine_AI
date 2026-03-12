import { useState } from 'react';
import { ArrowLeft, Search, Pill, AlertTriangle, Clock, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';

const Medicine = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Comprehensive medicine chart for 100+ medical problems
  const medicineChart = [
    // Common Pain & Fever
    { condition: "Headache", medicine: "Paracetamol 500mg", dosage: "1-2 tablets every 4-6 hours", category: "Pain", severity: "Mild", prescription: false },
    { condition: "Fever", medicine: "Paracetamol 650mg", dosage: "1 tablet every 6 hours", category: "Fever", severity: "Mild", prescription: false },
    { condition: "Body Pain", medicine: "Ibuprofen 400mg", dosage: "1 tablet twice daily after food", category: "Pain", severity: "Mild", prescription: false },
    { condition: "Muscle Pain", medicine: "Diclofenac 50mg", dosage: "1 tablet twice daily", category: "Pain", severity: "Moderate", prescription: false },
    { condition: "Joint Pain", medicine: "Aspirin 325mg", dosage: "1-2 tablets daily with food", category: "Pain", severity: "Mild", prescription: false },
    
    // Cold & Cough
    { condition: "Common Cold", medicine: "Cetrizine 10mg", dosage: "1 tablet at bedtime", category: "Cold", severity: "Mild", prescription: false },
    { condition: "Dry Cough", medicine: "Dextromethorphan syrup", dosage: "10ml three times daily", category: "Cough", severity: "Mild", prescription: false },
    { condition: "Wet Cough", medicine: "Bromhexine syrup", dosage: "10ml three times daily", category: "Cough", severity: "Mild", prescription: false },
    { condition: "Sore Throat", medicine: "Benzydamine gargle", dosage: "Gargle 15ml 3 times daily", category: "Throat", severity: "Mild", prescription: false },
    { condition: "Runny Nose", medicine: "Phenylephrine drops", dosage: "2-3 drops each nostril", category: "Cold", severity: "Mild", prescription: false },
    
    // Digestive Issues
    { condition: "Acidity", medicine: "Ranitidine 150mg", dosage: "1 tablet twice daily before meals", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Gas & Bloating", medicine: "Simethicone 40mg", dosage: "1 tablet after meals", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Constipation", medicine: "Isabgol (Psyllium)", dosage: "1 tsp with water at bedtime", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Diarrhea", medicine: "Loperamide 2mg", dosage: "1 tablet after each loose stool", category: "Digestive", severity: "Moderate", prescription: false },
    { condition: "Stomach Pain", medicine: "Antacid tablets", dosage: "2 tablets after meals", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Nausea", medicine: "Domperidone 10mg", dosage: "1 tablet before meals", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Vomiting", medicine: "Ondansetron 4mg", dosage: "1 tablet as needed", category: "Digestive", severity: "Moderate", prescription: true },
    
    // Skin Conditions
    { condition: "Skin Allergy", medicine: "Calamine lotion", dosage: "Apply 2-3 times daily", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Itching", medicine: "Cetrizine 10mg", dosage: "1 tablet daily", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Rash", medicine: "Hydrocortisone cream", dosage: "Apply thin layer twice daily", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Dry Skin", medicine: "Moisturizing lotion", dosage: "Apply after bath", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Minor Burns", medicine: "Silver sulfadiazine cream", dosage: "Apply gently 2-3 times", category: "Skin", severity: "Moderate", prescription: false },
    { condition: "Cuts & Wounds", medicine: "Povidone iodine", dosage: "Clean and apply antiseptic", category: "Skin", severity: "Mild", prescription: false },
    
    // Eye & Ear Problems
    { condition: "Eye Redness", medicine: "Artificial tears", dosage: "2 drops 3-4 times daily", category: "Eye", severity: "Mild", prescription: false },
    { condition: "Eye Irritation", medicine: "Ofloxacin drops", dosage: "1-2 drops twice daily", category: "Eye", severity: "Moderate", prescription: true },
    { condition: "Ear Pain", medicine: "Paracetamol + local heat", dosage: "500mg every 6 hours", category: "Ear", severity: "Moderate", prescription: false },
    { condition: "Ear Wax", medicine: "Waxsol drops", dosage: "5-10 drops daily for 3 days", category: "Ear", severity: "Mild", prescription: false },
    
    // Sleep & Anxiety
    { condition: "Insomnia", medicine: "Melatonin 3mg", dosage: "1 tablet 30 min before bed", category: "Sleep", severity: "Mild", prescription: false },
    { condition: "Mild Anxiety", medicine: "Ashwagandha capsules", dosage: "1 capsule twice daily", category: "Mental", severity: "Mild", prescription: false },
    { condition: "Stress", medicine: "Magnesium supplements", dosage: "200mg daily", category: "Mental", severity: "Mild", prescription: false },
    
    // Women's Health
    { condition: "Menstrual Cramps", medicine: "Mefenamic acid 250mg", dosage: "1 tablet 3 times daily", category: "Women", severity: "Moderate", prescription: false },
    { condition: "Heavy Periods", medicine: "Tranexamic acid 500mg", dosage: "1 tablet 3 times daily", category: "Women", severity: "Moderate", prescription: true },
    { condition: "UTI Symptoms", medicine: "Cranberry capsules", dosage: "1 capsule twice daily", category: "Women", severity: "Mild", prescription: false },
    
    // Respiratory Issues
    { condition: "Asthma (mild)", medicine: "Salbutamol inhaler", dosage: "2 puffs as needed", category: "Respiratory", severity: "Moderate", prescription: true },
    { condition: "Chest Congestion", medicine: "Guaifenesin syrup", dosage: "10ml every 4 hours", category: "Respiratory", severity: "Mild", prescription: false },
    { condition: "Allergic Rhinitis", medicine: "Montelukast 10mg", dosage: "1 tablet at bedtime", category: "Respiratory", severity: "Moderate", prescription: true },
    
    // Cardiovascular (Emergency - Consult Doctor)
    { condition: "High BP (emergency)", medicine: "Amlodipine 5mg", dosage: "Consult doctor immediately", category: "Heart", severity: "High", prescription: true },
    { condition: "Chest Pain", medicine: "Aspirin 325mg", dosage: "1 tablet + call emergency", category: "Heart", severity: "Critical", prescription: false },
    { condition: "Heart Palpitations", medicine: "Rest + monitor", dosage: "Seek immediate medical help", category: "Heart", severity: "High", prescription: true },
    
    // Diabetes Related
    { condition: "Low Blood Sugar", medicine: "Glucose tablets", dosage: "15g immediately", category: "Diabetes", severity: "Moderate", prescription: false },
    { condition: "High Blood Sugar", medicine: "Drink water + monitor", dosage: "Consult doctor if >300", category: "Diabetes", severity: "High", prescription: true },
    
    // Infections
    { condition: "Bacterial Infection", medicine: "Amoxicillin 500mg", dosage: "1 tablet 3 times daily", category: "Infection", severity: "Moderate", prescription: true },
    { condition: "Viral Fever", medicine: "Paracetamol + rest", dosage: "500mg every 6 hours", category: "Infection", severity: "Mild", prescription: false },
    { condition: "Fungal Infection", medicine: "Clotrimazole cream", dosage: "Apply twice daily", category: "Infection", severity: "Mild", prescription: false },
    
    // Nutritional & Vitamins
    { condition: "Vitamin D Deficiency", medicine: "Vitamin D3 60,000 IU", dosage: "Once weekly for 8 weeks", category: "Vitamins", severity: "Mild", prescription: false },
    { condition: "Iron Deficiency", medicine: "Ferrous sulfate 325mg", dosage: "1 tablet daily with Vitamin C", category: "Vitamins", severity: "Mild", prescription: false },
    { condition: "Vitamin B12 Deficiency", medicine: "Methylcobalamin 1500mcg", dosage: "1 tablet daily", category: "Vitamins", severity: "Mild", prescription: false },
    { condition: "Calcium Deficiency", medicine: "Calcium carbonate 500mg", dosage: "1 tablet twice daily", category: "Vitamins", severity: "Mild", prescription: false },
    
    // Elderly Care
    { condition: "Memory Issues", medicine: "Ginkgo biloba", dosage: "120mg daily", category: "Elderly", severity: "Mild", prescription: false },
    { condition: "Joint Stiffness", medicine: "Glucosamine 1500mg", dosage: "1 tablet daily", category: "Elderly", severity: "Mild", prescription: false },
    { condition: "Blood Circulation", medicine: "Pentoxifylline 400mg", dosage: "1 tablet twice daily", category: "Elderly", severity: "Moderate", prescription: true },
    
    // Child Health (Under supervision)
    { condition: "Child Fever", medicine: "Paracetamol (pediatric)", dosage: "10-15mg/kg body weight", category: "Pediatric", severity: "Mild", prescription: false },
    { condition: "Child Cough", medicine: "Honey (>1 year)", dosage: "1 tsp as needed", category: "Pediatric", severity: "Mild", prescription: false },
    { condition: "Teething Pain", medicine: "Teething gel", dosage: "Apply small amount", category: "Pediatric", severity: "Mild", prescription: false },
    
    // Emergency Conditions
    { condition: "Allergic Reaction", medicine: "Cetirizine 10mg", dosage: "1 tablet + monitor", category: "Emergency", severity: "High", prescription: false },
    { condition: "Severe Allergy", medicine: "Epinephrine auto-injector", dosage: "Use + call 108", category: "Emergency", severity: "Critical", prescription: true },
    { condition: "Poisoning", medicine: "Activated charcoal", dosage: "Call poison control first", category: "Emergency", severity: "Critical", prescription: false },
    { condition: "Snake Bite", medicine: "No home treatment", dosage: "Rush to hospital immediately", category: "Emergency", severity: "Critical", prescription: true },
    
    // Additional Common Conditions
    { condition: "Motion Sickness", medicine: "Dramamine 50mg", dosage: "1 tablet 1 hour before travel", category: "Travel", severity: "Mild", prescription: false },
    { condition: "Jet Lag", medicine: "Melatonin 3mg", dosage: "1 tablet at destination bedtime", category: "Travel", severity: "Mild", prescription: false },
    { condition: "Sunburn", medicine: "Aloe vera gel", dosage: "Apply liberally 3-4 times", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Insect Bites", medicine: "Antihistamine cream", dosage: "Apply to affected area", category: "Skin", severity: "Mild", prescription: false },
    { condition: "Food Poisoning", medicine: "ORS solution", dosage: "Frequent small sips", category: "Digestive", severity: "Moderate", prescription: false },
    { condition: "Hangover", medicine: "Paracetamol + hydration", dosage: "500mg + plenty of water", category: "General", severity: "Mild", prescription: false },
    { condition: "Migraine", medicine: "Sumatriptan 50mg", dosage: "1 tablet at onset", category: "Pain", severity: "Moderate", prescription: true },
    { condition: "Toothache", medicine: "Clove oil", dosage: "Apply with cotton swab", category: "Dental", severity: "Moderate", prescription: false },
    { condition: "Gum Pain", medicine: "Benzocaine gel", dosage: "Apply as needed", category: "Dental", severity: "Mild", prescription: false },
    { condition: "Bad Breath", medicine: "Chlorhexidine mouthwash", dosage: "Rinse twice daily", category: "Dental", severity: "Mild", prescription: false },
    { condition: "Mouth Ulcers", medicine: "Benzydamine gel", dosage: "Apply 3-4 times daily", category: "Oral", severity: "Mild", prescription: false },
    { condition: "Hiccups", medicine: "Hold breath technique", dosage: "10-15 seconds repeatedly", category: "General", severity: "Mild", prescription: false },
    { condition: "Leg Cramps", medicine: "Magnesium supplement", dosage: "200mg at bedtime", category: "Muscle", severity: "Mild", prescription: false },
    { condition: "Back Pain", medicine: "Diclofenac gel", dosage: "Apply 3-4 times daily", category: "Pain", severity: "Moderate", prescription: false },
    { condition: "Neck Pain", medicine: "Hot/cold compress", dosage: "15 minutes every 2 hours", category: "Pain", severity: "Mild", prescription: false },
    { condition: "Knee Pain", medicine: "Glucosamine + Chondroitin", dosage: "1 tablet daily", category: "Joint", severity: "Mild", prescription: false },
    { condition: "Shoulder Pain", medicine: "Voltaren gel", dosage: "Apply thin layer 3 times", category: "Pain", severity: "Moderate", prescription: false },
    { condition: "Wrist Pain", medicine: "Rest + support", dosage: "Avoid repetitive motions", category: "Pain", severity: "Mild", prescription: false },
    { condition: "Eye Strain", medicine: "Lubricating drops", dosage: "2 drops every 2 hours", category: "Eye", severity: "Mild", prescription: false },
    { condition: "Dry Eyes", medicine: "Carboxymethylcellulose drops", dosage: "1-2 drops as needed", category: "Eye", severity: "Mild", prescription: false },
    { condition: "Pink Eye", medicine: "Antibiotic drops", dosage: "Consult doctor for prescription", category: "Eye", severity: "Moderate", prescription: true },
    { condition: "Hearing Loss", medicine: "Ear wax removal", dosage: "See ENT specialist", category: "Ear", severity: "Moderate", prescription: true },
    { condition: "Tinnitus", medicine: "Ginkgo biloba", dosage: "40mg three times daily", category: "Ear", severity: "Mild", prescription: false },
    { condition: "Vertigo", medicine: "Betahistine 16mg", dosage: "1 tablet three times daily", category: "Neurological", severity: "Moderate", prescription: true },
    { condition: "Dizziness", medicine: "Rest + hydration", dosage: "Sit down + drink fluids", category: "General", severity: "Mild", prescription: false },
    { condition: "Fainting", medicine: "Lie down + elevate legs", dosage: "Check for underlying cause", category: "Emergency", severity: "Moderate", prescription: false },
    { condition: "Panic Attack", medicine: "Breathing exercises", dosage: "Deep slow breaths", category: "Mental", severity: "Moderate", prescription: false },
    { condition: "Depression (mild)", medicine: "St. John's Wort", dosage: "300mg three times daily", category: "Mental", severity: "Mild", prescription: false },
    { condition: "Anxiety (severe)", medicine: "Lorazepam 0.5mg", dosage: "Consult psychiatrist", category: "Mental", severity: "High", prescription: true },
    { condition: "ADHD", medicine: "Behavioral therapy first", dosage: "Consult specialist", category: "Mental", severity: "Moderate", prescription: true },
    { condition: "Seasonal Allergies", medicine: "Loratadine 10mg", dosage: "1 tablet daily", category: "Allergy", severity: "Mild", prescription: false },
    { condition: "Food Allergies", medicine: "Avoid trigger foods", dosage: "Carry emergency medication", category: "Allergy", severity: "High", prescription: true },
    { condition: "Lactose Intolerance", medicine: "Lactase enzyme", dosage: "Before dairy consumption", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Gluten Intolerance", medicine: "Gluten-free diet", dosage: "Complete avoidance", category: "Digestive", severity: "Moderate", prescription: false },
    { condition: "Heartburn", medicine: "Omeprazole 20mg", dosage: "1 tablet before breakfast", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Peptic Ulcer", medicine: "Pantoprazole 40mg", dosage: "Consult gastroenterologist", category: "Digestive", severity: "High", prescription: true },
    { condition: "IBS", medicine: "Peppermint oil capsules", dosage: "1 capsule before meals", category: "Digestive", severity: "Moderate", prescription: false },
    { condition: "Hemorrhoids", medicine: "Preparation H ointment", dosage: "Apply twice daily", category: "Digestive", severity: "Mild", prescription: false },
    { condition: "Kidney Stones", medicine: "Increase water intake", dosage: "3-4 liters daily", category: "Urological", severity: "High", prescription: true },
    { condition: "UTI (confirmed)", medicine: "Nitrofurantoin 100mg", dosage: "Consult doctor for culture", category: "Urological", severity: "Moderate", prescription: true },
    { condition: "Prostate Issues", medicine: "Saw palmetto extract", dosage: "320mg daily", category: "Men", severity: "Mild", prescription: false },
    { condition: "Erectile Dysfunction", medicine: "Consult urologist", dosage: "Professional evaluation needed", category: "Men", severity: "Moderate", prescription: true },
    { condition: "Premature Ejaculation", medicine: "Behavioral techniques", dosage: "Consult specialist", category: "Men", severity: "Moderate", prescription: true },
    { condition: "Menopause Symptoms", medicine: "Black cohosh extract", dosage: "20mg twice daily", category: "Women", severity: "Mild", prescription: false },
    { condition: "PCOS", medicine: "Metformin 500mg", dosage: "Consult gynecologist", category: "Women", severity: "Moderate", prescription: true },
    { condition: "Endometriosis", medicine: "Pain management", dosage: "Specialist consultation required", category: "Women", severity: "High", prescription: true },
    { condition: "Pregnancy Nausea", medicine: "Ginger capsules", dosage: "250mg three times daily", category: "Pregnancy", severity: "Mild", prescription: false },
    { condition: "Postpartum Depression", medicine: "Professional counseling", dosage: "Immediate psychiatric care", category: "Pregnancy", severity: "High", prescription: true },
    { condition: "Breastfeeding Issues", medicine: "Lactation consultant", dosage: "Professional guidance", category: "Pregnancy", severity: "Mild", prescription: false },
    { condition: "Osteoporosis", medicine: "Calcium + Vitamin D", dosage: "1200mg Ca + 800 IU D", category: "Bone", severity: "Moderate", prescription: false },
    { condition: "Arthritis", medicine: "Turmeric supplements", dosage: "500mg twice daily", category: "Joint", severity: "Moderate", prescription: false },
    { condition: "Gout", medicine: "Allopurinol 100mg", dosage: "Consult rheumatologist", category: "Joint", severity: "Moderate", prescription: true },
    { condition: "Fibromyalgia", medicine: "Pregabalin 75mg", dosage: "Consult pain specialist", category: "Pain", severity: "High", prescription: true },
    { condition: "Chronic Fatigue", medicine: "CoQ10 supplements", dosage: "100mg daily", category: "General", severity: "Moderate", prescription: false },
    { condition: "Sleep Apnea", medicine: "CPAP therapy", dosage: "Sleep study required", category: "Sleep", severity: "High", prescription: true },
    { condition: "Restless Leg Syndrome", medicine: "Iron supplements", dosage: "Check iron levels first", category: "Sleep", severity: "Moderate", prescription: false },
    { condition: "Snoring", medicine: "Nasal strips", dosage: "Use during sleep", category: "Sleep", severity: "Mild", prescription: false },
    { condition: "Altitude Sickness", medicine: "Acetazolamide 250mg", dosage: "Start 1 day before ascent", category: "Travel", severity: "Moderate", prescription: true },
    { condition: "Traveler's Diarrhea", medicine: "Loperamide 2mg", dosage: "After each loose stool", category: "Travel", severity: "Mild", prescription: false },
    { condition: "Malaria Prevention", medicine: "Doxycycline 100mg", dosage: "Start 1 week before travel", category: "Travel", severity: "High", prescription: true },
    { condition: "Blood Clot Risk", medicine: "Compression socks", dosage: "During long flights", category: "Travel", severity: "Moderate", prescription: false }
  ];

  const categories = [
    { name: "All", count: medicineChart.length },
    { name: "Pain", count: medicineChart.filter(m => m.category === "Pain").length },
    { name: "Digestive", count: medicineChart.filter(m => m.category === "Digestive").length },
    { name: "Cold", count: medicineChart.filter(m => m.category === "Cold").length },
    { name: "Cough", count: medicineChart.filter(m => m.category === "Cough").length },
    { name: "Skin", count: medicineChart.filter(m => m.category === "Skin").length },
    { name: "Emergency", count: medicineChart.filter(m => m.category === "Emergency").length },
    { name: "Women", count: medicineChart.filter(m => m.category === "Women").length },
    { name: "Heart", count: medicineChart.filter(m => m.category === "Heart").length },
    { name: "Mental", count: medicineChart.filter(m => m.category === "Mental").length },
  ];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      toast({
        title: "Searching Medicine Chart",
        description: `Looking for treatments related to: ${searchQuery}`,
      });
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical':
        return 'bg-emergency text-emergency-foreground';
      case 'High':
        return 'bg-warning text-warning-foreground';
      case 'Moderate':
        return 'bg-info text-info-foreground';
      default:
        return 'bg-success text-success-foreground';
    }
  };

  const filteredMedicines = medicineChart.filter(med => {
    const matchesSearch = med.condition.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         med.medicine.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === 'All') {
      return matchesSearch;
    }
    if (selectedCategory === 'Cold') {
      return matchesSearch && (med.category === 'Cold' || med.category === 'Cough');
    }
    return matchesSearch && med.category === selectedCategory;
  });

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
          <Pill className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Medicine Chart</h1>
          <p className="text-muted-foreground">Comprehensive offline medicine guide for 100+ conditions</p>
        </div>

        {/* Search */}
        <div className="flex space-x-2 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conditions or medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch}>
            Search
          </Button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <Button
              key={category.name}
              variant={selectedCategory === category.name ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.name)}
              className="flex items-center space-x-1"
            >
              <span>{category.name}</span>
              <Badge variant="secondary" className="ml-1 text-xs">
                {category.count}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Warning */}
        <Card className="mb-6 border-warning bg-warning/5">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
              <div>
                <h3 className="font-medium text-warning">Important Medical Disclaimer</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  This is for informational purposes only. Always consult healthcare professionals for proper diagnosis and treatment. 
                  In emergency situations, call 108 immediately.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medicine List */}
        <div className="space-y-3">
          {filteredMedicines.map((med, index) => (
            <Card key={index} className="border-l-4 border-l-primary hover:shadow-soft transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-foreground">{med.condition}</h3>
                    <p className="text-primary font-medium">{med.medicine}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <Badge className={getSeverityColor(med.severity)}>
                      {med.severity}
                    </Badge>
                    {med.prescription && (
                      <Badge variant="outline" className="text-xs">
                        Rx Required
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm text-muted-foreground">
                      <strong>Dosage:</strong> {med.dosage}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {med.category}
                    </Badge>
                    {med.prescription && (
                      <div className="flex items-center space-x-1 text-warning">
                        <Info className="h-3 w-3" />
                        <span className="text-xs">Consult Doctor</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredMedicines.length === 0 && (
          <div className="text-center py-8">
            <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No medicines found for your search.</p>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{medicineChart.length}</div>
              <p className="text-sm text-muted-foreground">Total Conditions</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-success">
                {medicineChart.filter(m => !m.prescription).length}
              </div>
              <p className="text-sm text-muted-foreground">OTC Available</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Medicine;