import { useState } from 'react';
import { useAuth } from '@/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Layout from '@/components/Layout';
import { toast } from '@/hooks/use-toast';
import { Star } from 'lucide-react';

const Feedback = () => {
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const { currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast({ title: "Rating Required", description: "Please select a star rating before submitting.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    if (!currentUser) {
      toast({ title: "Authentication Error", description: "You must be logged in to submit feedback.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    try {
      const feedbackData = {
        rating,
        text: feedback,
        userId: currentUser.uid,
        userEmail: currentUser.email || 'Not available',
      };

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(feedbackData),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      toast({ title: "Success", description: "Thank you for your feedback!" });
      setFeedback('');
      setRating(0);
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      toast({ title: "Error", description: "Failed to submit feedback. Please try again later.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[calc(100vh-150px)] bg-background p-4 sm:p-6 md:p-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Share Your Feedback</CardTitle>
            <CardDescription className="text-center">Your insights help us improve LifelineAI.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2 text-center">
                <Label>How would you rate your experience?</Label>
                <div className="flex justify-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-8 w-8 cursor-pointer transition-colors ${
                        (hoverRating || rating) >= star
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-muted-foreground'
                      }`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Tell us more (optional)</Label>
                <Textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="What did you like or what could be better?"
                  className="min-h-[120px]"
                />
              </div>
              <Button type="submit" disabled={isSubmitting || rating === 0} className="w-full">
                {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Feedback;