import React, { useState, useEffect } from 'react';
import { MessageSquareWarning, Sparkles, CheckCircle2, Star } from 'lucide-react';
import { callGemini } from '../lib/geminiHelper';
import mockData from '../data/mockBusiness.json';

const StarRating = ({ rating }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star 
          key={star} 
          size={14} 
          className={star <= rating ? "fill-amber-400 text-amber-400" : "text-charcoal-700"} 
        />
      ))}
    </div>
  );
};

export default function ReviewResponder({ onReviewAnswered }) {
  const [reviews, setReviews] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [, setError] = useState('');

  // Load unanswered reviews on mount
  useEffect(() => {
    const unanswered = mockData.reviews
      .filter(r => !r.responded)
      .map(r => ({
        ...r,
        status: 'pending', // pending, generating, answered
        generatedResponse: null
      }));
    setReviews(unanswered);
  }, []);

  const handleClearBacklog = async () => {
    setIsProcessing(true);
    setError('');

    // Process sequentially to stagger the animations and not hit rate limits simultaneously
    for (let i = 0; i < reviews.length; i++) {
      const review = reviews[i];
      if (review.status === 'answered') continue;

      // Update state to show generation in progress
      setReviews(prev => prev.map((r, idx) => 
        idx === i ? { ...r, status: 'generating' } : r
      ));

      try {
        const context = {
          businessName: mockData.business.name,
          category: mockData.business.category,
          review: {
            reviewerName: review.reviewerName,
            rating: review.rating,
            text: review.text,
            date: review.date
          }
        };

        const response = await callGemini('respond_review', context);
        
        if (response && response.responseText) {
          setReviews(prev => prev.map((r, idx) => 
            idx === i ? { ...r, status: 'answered', generatedResponse: response.responseText } : r
          ));
          if (onReviewAnswered) onReviewAnswered();
        } else {
          throw new Error("Invalid response");
        }
      } catch (err) {
        console.error("API Error, falling back to mock response", err);
        // Fallback mock response based on tone
        const mockResponse = review.rating >= 4 
          ? `Thank you so much, ${review.reviewerName}! We truly appreciate your feedback and are thrilled you had a great experience.`
          : `Hi ${review.reviewerName}, we apologize that your experience didn't meet your expectations. Please reach out to us at info@brewandco.com so we can make this right.`;
        
        await new Promise(resolve => setTimeout(resolve, 1500)); // simulate delay
        setReviews(prev => prev.map((r, idx) => 
          idx === i ? { ...r, status: 'answered', generatedResponse: mockResponse } : r
        ));
        if (onReviewAnswered) onReviewAnswered();
      }
      
      // Small pause between processing to visually stagger
      await new Promise(resolve => setTimeout(resolve, 600));
    }

    setIsProcessing(false);
  };

  return (
    <div id="reviews" className="bg-charcoal-900/60 border border-charcoal-800 rounded-2xl p-8 shadow-sm relative flex flex-col h-full scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center">
            <MessageSquareWarning size={20} className="text-rose-400 mr-2" />
            Review Backlog
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            {reviews.filter(r => r.status !== 'answered').length} reviews need your attention.
          </p>
        </div>
        
        <button 
          onClick={handleClearBacklog}
          disabled={isProcessing || reviews.every(r => r.status === 'answered')}
          className="flex items-center px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-charcoal-950 font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_12px_rgba(16,185,129,0.2)]"
        >
          {isProcessing ? (
            <>
              <Sparkles size={16} className="mr-2 animate-pulse" />
              Processing...
            </>
          ) : (
            <>
              <Sparkles size={16} className="mr-2" />
              Clear Backlog with AI
            </>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {reviews.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 border border-dashed border-charcoal-700 rounded-xl bg-charcoal-950/50">
            No unanswered reviews! Great job.
          </div>
        ) : (
          reviews.map((review) => (
            <div 
              key={review.id} 
              className={`p-5 rounded-xl border transition-all duration-500 ${
                review.status === 'answered' 
                  ? 'bg-emerald-500/5 border-emerald-500/20' 
                  : 'bg-charcoal-950 border-charcoal-800'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-semibold text-zinc-200">{review.reviewerName}</span>
                  <div className="mt-1">
                    <StarRating rating={review.rating} />
                  </div>
                </div>
                {review.status === 'answered' && (
                  <div className="flex items-center text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full text-xs font-bold animate-in fade-in slide-in-from-right-4 duration-500">
                    <CheckCircle2 size={14} className="mr-1.5" />
                    Answered
                  </div>
                )}
                {review.status === 'generating' && (
                  <div className="flex items-center text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse">
                    <Sparkles size={14} className="mr-1.5" />
                    Drafting...
                  </div>
                )}
              </div>
              
              <p className="text-zinc-400 text-sm italic mb-4">"{review.text}"</p>

              {review.status === 'generating' && (
                <div className="mt-4 p-4 bg-charcoal-900 border border-charcoal-800 rounded-lg relative overflow-hidden animate-pulse">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-charcoal-700 rounded-l-lg"></div>
                  <div className="h-3 bg-charcoal-700 rounded w-1/4 mb-3 ml-2"></div>
                  <div className="h-3 bg-charcoal-700 rounded w-full mb-2 ml-2"></div>
                  <div className="h-3 bg-charcoal-700 rounded w-5/6 ml-2"></div>
                </div>
              )}

              {review.generatedResponse && (
                <div className="mt-4 p-4 bg-charcoal-900 border border-charcoal-700 rounded-lg relative overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 rounded-l-lg"></div>
                  <p className="text-zinc-300 text-sm pl-2">
                    <span className="font-semibold text-emerald-400 text-xs uppercase tracking-wider block mb-1">AI Response</span>
                    {review.generatedResponse}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
