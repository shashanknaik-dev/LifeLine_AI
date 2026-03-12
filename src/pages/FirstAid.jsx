import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Heart, Mic, Type, Play, Search, BookOpen, AlertTriangle } from 'lucide-react';
import firstAidData from './firstAidGuides.json';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';

const FirstAid = () => {
  const [inputMode, setInputMode] = useState('text');
  const [isListening, setIsListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [firstAidGuides, setFirstAidGuides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGuides = async () => {
      // Simulate a network request and load data from the imported JSON
      setFirstAidGuides(firstAidData);
      setIsLoading(false);
    };

    fetchGuides();
  }, []);

  const categories = useMemo(() => {
    if (firstAidGuides.length === 0) return [];
    const categoryCounts = firstAidGuides.reduce((acc, guide) => {
      acc[guide.category] = (acc[guide.category] || 0) + 1;
      return acc;
    }, {});

    const categoryDetails = {
      "Cardiac": "emergency",
      "Trauma": "warning",
      "Burns": "orange",
      "Environmental": "teal",
      "Medical": "purple",
      "Poisoning": "info",
    };

    const dynamicCategories = Object.keys(categoryCounts).map(cat => ({
      name: cat,
      count: categoryCounts[cat],
      color: categoryDetails[cat] || 'primary'
    }));

    return [
      { name: "All", count: firstAidGuides.length, color: "primary" },
      ...dynamicCategories.sort((a,b) => a.name.localeCompare(b.name))
    ];
  }, [firstAidGuides]);

  const [selectedCategory, setSelectedCategory] = useState('All');

  const colorClassMap = {
    primary: {
      bg: 'bg-primary',
      text: 'text-primary-foreground',
      shadow: 'shadow-primary',
      border: 'border-l-primary',
    },
    emergency: { bg: 'bg-emergency', text: 'text-emergency-foreground', shadow: 'shadow-emergency', border: 'border-l-emergency' },
    warning: { bg: 'bg-warning', text: 'text-warning-foreground', shadow: 'shadow-warning', border: 'border-l-warning' },
    orange: { bg: 'bg-orange', text: 'text-orange-foreground', shadow: 'shadow-orange', border: 'border-l-orange' },
    teal: { bg: 'bg-teal', text: 'text-teal-foreground', shadow: 'shadow-teal', border: 'border-l-teal' },
    purple: { bg: 'bg-purple', text: 'text-purple-foreground', shadow: 'shadow-purple', border: 'border-l-purple' },
    info: { bg: 'bg-info', text: 'text-info-foreground', shadow: 'shadow-info', border: 'border-l-info' },
  };

  const getCategoryClasses = (categoryName) => {
    const colorName = categories.find(c => c.name === categoryName)?.color || 'primary';
    return colorClassMap[colorName] || colorClassMap.primary;
  };

  const toggleInputMode = () => {
    setInputMode(inputMode === 'text' ? 'voice' : 'text');
    if (inputMode === 'voice') {
      setIsListening(false);
    }
  };

  const toggleListening = () => {
    if (inputMode === 'voice') {
      setIsListening(!isListening);
      toast({
        title: isListening ? "Voice Input Stopped" : "Voice Input Started",
        description: isListening ? "Switched to text mode" : "Speak your first aid question",
      });
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      toast({
        title: "Searching First Aid Guides",
        description: `Looking for guides related to: ${searchQuery}`,
      });
    }
  };

  const playVideo = (videoId, title) => {
    if (videoId && videoId.startsWith("http")) {
      window.open(videoId, '_blank', 'noopener,noreferrer');
    } else {
      toast({
        title: "Video Not Available",
        description: `The video for "${title}" is not available yet.`,
        variant: "destructive"
      });
    }
  };

  const getEmergencyColor = (level) => {
    switch (level) {
      case 'Critical':
        return 'bg-emergency text-emergency-foreground shadow-emergency';
      case 'High':
        return 'bg-warning text-warning-foreground shadow-warning';
      case 'Medium':
        return 'bg-info text-info-foreground shadow-medical';
      default:
        return 'bg-primary text-primary-foreground shadow-medical';
    }
  };

  const filteredGuides = firstAidGuides.filter(guide => {
    const matchesSearch = guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         guide.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || guide.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return <Layout><div>Loading guides...</div></Layout>;
  }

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

        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-hero rounded-full shadow-glow mb-4 animate-float">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            First Aid Assistant
          </h1>
          <p className="text-muted-foreground text-lg">Get step-by-step guidance for emergency situations</p>
        </div>

        {/* Category Filter */}
        <div className="mb-6 animate-slide-up">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button
                key={category.name}
                variant={selectedCategory === category.name ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.name)}
                className={`transition-spring ${
                  selectedCategory === category.name ? `${colorClassMap[category.color]?.bg} ${colorClassMap[category.color]?.text} ${colorClassMap[category.color]?.shadow}` : 'hover:scale-105'
                }`}
              >
                {category.name} ({category.count})
              </Button>
            ))}
          </div>
        </div>

        {/* Input Mode Selector */}
        <div className="flex justify-center mb-6">
          <div className="flex bg-muted rounded-lg p-1">
            <Button
              variant={inputMode === 'text' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setInputMode('text')}
              className="flex items-center"
            >
              <Type className="h-4 w-4 mr-2" />
              Text
            </Button>
            <Button
              variant={inputMode === 'voice' ? 'default' : 'ghost'}
              size="sm"
              onClick={toggleInputMode}
              className="flex items-center"
            >
              <Mic className="h-4 w-4 mr-2" />
              Voice
            </Button>
          </div>
        </div>

        {/* Enhanced Search Input */}
        <div className="mb-6 animate-slide-up">
          {inputMode === 'text' ? (
            <div className="flex space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by emergency type, category, or symptoms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 transition-spring focus:shadow-glow"
                />
              </div>
              <Button onClick={handleSearch} size="icon" className="transition-spring hover:scale-105">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <Button
                onClick={toggleListening}
                size="lg"
                variant={isListening ? 'destructive' : 'default'}
                className={`rounded-full transition-spring hover:scale-105 ${isListening ? 'animate-pulse shadow-emergency' : 'shadow-medical'}`}
              >
                <Mic className="h-6 w-6 mr-2" />
                {isListening ? 'Stop Listening' : 'Start Voice Input'}
              </Button>
              {isListening && (
                <p className="text-sm text-muted-foreground mt-2 animate-fade-in">
                  🎤 Listening... Speak your first aid question
                </p>
              )}
            </div>
          )}
        </div>

        {/* First Aid Guides */}
        <Tabs defaultValue="guides" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="guides">
              <BookOpen className="h-4 w-4 mr-2" />
              Guides
            </TabsTrigger>
            <TabsTrigger value="videos">
              <Play className="h-4 w-4 mr-2" />
              Videos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="guides" className="space-y-4 animate-fade-in">
            {filteredGuides.length > 0 ? (
              filteredGuides.map((guide, index) => (
              <Card 
                key={guide.id} 
                className={`border-l-4 ${getCategoryClasses(guide.category).border} hover:shadow-glow transition-spring animate-scale-in`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-lg">{guide.title}</CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {guide.category}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-4 text-sm">
                        🕐 {guide.estimatedTime} • Step-by-step emergency guide
                      </CardDescription>
                    </div>
                    <Badge className={`${getEmergencyColor(guide.emergency)} animate-pulse`}>
                      {guide.emergency}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {guide.warnings && (
                    <div className="mb-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                        <div className="text-sm">
                          <span className="font-semibold text-warning">Critical Warnings:</span>
                          <ul className="mt-1 space-y-1">
                            {guide.warnings.map((warning, idx) => (
                              <li key={idx} className="text-foreground">• {warning}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="space-y-3">
                    {guide.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-smooth">
                        <span className={`flex-shrink-0 w-7 h-7 ${getCategoryClasses(guide.category).bg} text-white text-sm font-bold rounded-full flex items-center justify-center`}>
                          {stepIndex + 1}
                        </span>
                        <span className="text-foreground text-sm leading-relaxed">{step}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="w-full mt-6 transition-spring hover:scale-[1.02]"
                    variant="outline"
                    onClick={() => playVideo(guide.videoId, guide.title)}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Watch Video Guide
                  </Button>
                </CardContent>
              </Card>
            ))
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p>No guides found for "{searchQuery}" in the "{selectedCategory}" category.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos" className="space-y-4 animate-fade-in">
            {filteredGuides.map((guide, index) => (
              <Card 
                key={guide.id} 
                className="cursor-pointer hover:shadow-glow transition-spring transform hover:scale-[1.02] animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center ${getCategoryClasses(guide.category).shadow}`}>
                      <Play className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{guide.title}</h3>
                      <p className="text-muted-foreground text-sm mb-2">
                        🎥 Video Tutorial • {guide.estimatedTime}
                      </p>
                      <div className="flex gap-2">
                        <Badge className={getEmergencyColor(guide.emergency)}>
                          {guide.emergency}
                        </Badge>
                        <Badge variant="outline">
                          {guide.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    className="w-full mt-4 transition-spring hover:scale-[1.02]"
                    onClick={() => playVideo(guide.videoId, guide.title)}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Play Video
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default FirstAid;