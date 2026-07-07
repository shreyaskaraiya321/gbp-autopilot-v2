import React, { useState, useEffect } from 'react';
import { Sparkles, MessageCircle, Send } from 'lucide-react';
import { callGemini } from '../lib/geminiHelper';
import mockData from '../data/mockBusiness.json';

export default function WeeklyDigest() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDigest = async () => {
      try {
        const context = {
          businessName: mockData.business.name,
          activity: {
            postsGenerated: 3,
            reviewsResponded: mockData.reviews.filter(r => !r.responded).length,
            questionsAnswered: mockData.questionsAndAnswers.filter(q => q.answer === null).length
          }
        };

        const response = await callGemini('weekly_digest', context);
        
        if (response && response.message) {
          setMessage(response.message);
        } else {
          throw new Error("Invalid response format");
        }
      } catch (err) {
        console.error("API Error, falling back to mock digest", err);
        // Fallback message
        await new Promise(resolve => setTimeout(resolve, 1500));
        setMessage("Hey there! 👋 Just a quick update: we generated 3 fresh posts, replied to 2 reviews, and answered 1 customer question for Brew & Co today. Your profile is looking great and fully up to date! Let's keep this momentum going. 🚀");
      } finally {
        setLoading(false);
      }
    };

    fetchDigest();
  }, []);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <div className="bg-charcoal-900/60 border border-charcoal-800 rounded-2xl p-8 shadow-sm relative mt-6">
      <div className="flex items-center mb-6">
        <MessageCircle size={20} className="text-emerald-400 mr-2" />
        <h2 className="text-xl font-semibold">Weekly AI Digest</h2>
      </div>

      <div className="flex justify-start mb-6">
        <div className="relative max-w-xl">
          {/* Tail of the bubble */}
          <div className="absolute -left-3 top-0 w-6 h-6 bg-emerald-900 rounded-br-full" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}></div>
          
          <div className="bg-emerald-900/80 border border-emerald-800/50 rounded-2xl rounded-tl-none p-5 text-emerald-50 shadow-lg relative z-10">
            {loading ? (
              <div className="flex items-center text-emerald-200/70 animate-pulse">
                <Sparkles size={16} className="mr-2" />
                Drafting your weekly digest...
              </div>
            ) : (
              <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                {message}
              </p>
            )}
            {!loading && (
              <div className="text-[10px] text-emerald-300/50 text-right mt-2 font-medium">
                Just now
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-start pl-4">
        <a 
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center px-5 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold rounded-full transition-all shadow-[0_0_15px_rgba(37,211,102,0.3)] hover:shadow-[0_0_20px_rgba(37,211,102,0.4)] ${loading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <Send size={16} className="mr-2" />
          Send via WhatsApp
        </a>
      </div>
    </div>
  );
}
