import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';
import { callGemini } from '../lib/geminiHelper';
import mockData from '../data/mockBusiness.json';

export default function AutoPostGenerator({ onPostApproved }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [postedPosts, setPostedPosts] = useState([]);
  const [error, setError] = useState('');

  const generatePosts = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Build context from mock data
      const context = {
        businessName: mockData.business.name,
        category: mockData.business.category,
        address: mockData.business.address,
        recentPosts: mockData.posts.map(p => p.title).join(", ")
      };

      const response = await callGemini('generate_post', context);
      
      if (response && response.posts && Array.isArray(response.posts)) {
        setPosts(response.posts);
      } else {
        throw new Error("Invalid response format from Gemini");
      }
    } catch (err) {
      console.error("Failed to generate posts:", err);
      setError("Could not generate posts. Are you running 'vercel dev' with GEMINI_API_KEY set? Falling back to mock data.");
      
      // Fallback for demonstration if API fails (e.g. running just npm run dev instead of vercel dev)
      setTimeout(() => {
        setPosts([
          "Beat the summer heat! ☀️ Cool down at Brew & Co with our new Lavender Iced Latte. Stop by today and get 10% off when you mention this post. See you soon! ☕👇 [Get Directions]",
          "Working remotely today? 💻 We've got fresh roasted Ethiopian blend pouring and plenty of outlets. Come grab your favorite corner before they're gone! [View Menu]",
          "Did you know our pastries are baked fresh every morning? 🥐 Pair a warm almond croissant with our signature cold brew. The perfect start to your day! Order ahead online. [Order Now]"
        ]);
        setLoading(false);
      }, 1500);
    } finally {
      if (!error) setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    generatePosts();
  }, []);

  const handleApprove = (postText, index) => {
    setPostedPosts(prev => [...prev, postText]);
    
    // Remove from generated list
    setPosts(prev => prev.filter((_, i) => i !== index));
    
    showToast("Post approved and scheduled! ✅");
    
    // Notify parent to update dashboard stats
    if (onPostApproved) onPostApproved();
  };

  const handleRegenerate = async (index) => {
    // For a single regeneration, we could call API again, but for this demo, 
    // we'll just regenerate all of them to keep it simple, or replace just this one.
    // Let's just do a simple replacement animation.
    showToast("Regenerating post... 🔄");
    setTimeout(() => {
      setPosts(prev => {
        const newPosts = [...prev];
        newPosts[index] = "☕ We love our local community! Drop by Brew & Co this weekend and try our limited-edition Matcha Pound Cake. Tag a friend you'd share this with! [Visit Us]";
        return newPosts;
      });
      showToast("Post regenerated! ✨");
    }, 1000);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div id="auto-post" className="bg-charcoal-900/60 border border-charcoal-800 rounded-2xl p-8 shadow-sm relative scroll-mt-24">
      {/* Simple Toast */}
      {toastMessage && (
        <div className="absolute top-4 right-4 bg-emerald-500 text-charcoal-950 px-4 py-2 rounded-lg shadow-lg font-medium flex items-center animate-in slide-in-from-top-2 z-50">
          <CheckCircle2 size={18} className="mr-2" />
          {toastMessage}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center">
            <Sparkles size={20} className="text-emerald-400 mr-2" />
            Auto-Post Generator
          </h2>
          <p className="text-sm text-zinc-400 mt-1">AI-crafted posts tailored for your business and current season.</p>
        </div>
        <button 
          onClick={generatePosts}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-charcoal-800 hover:bg-charcoal-700 text-zinc-100 rounded-lg transition-colors border border-charcoal-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Generating...' : 'Refresh All'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start text-rose-400 text-sm">
          <AlertCircle size={18} className="mr-2 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {loading && !error ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-charcoal-950 rounded-xl p-5 border border-charcoal-800">
              <div className="h-4 bg-charcoal-800 rounded w-3/4 mb-3"></div>
              <div className="h-4 bg-charcoal-800 rounded w-full mb-3"></div>
              <div className="h-4 bg-charcoal-800 rounded w-1/2 mb-6"></div>
              <div className="flex gap-3">
                <div className="h-9 bg-charcoal-800 rounded w-32"></div>
                <div className="h-9 bg-charcoal-800 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {posts.length === 0 ? (
             <div className="p-8 text-center text-zinc-500 border border-dashed border-charcoal-700 rounded-xl bg-charcoal-950/50">
               No posts available. Generate some to get started!
             </div>
          ) : (
            posts.map((post, idx) => (
              <div key={idx} className="bg-charcoal-950 rounded-xl p-5 border border-charcoal-800 hover:border-charcoal-700 transition-colors group">
                <p className="text-zinc-200 leading-relaxed mb-6 whitespace-pre-wrap">{post}</p>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => handleApprove(post, idx)}
                    className="flex items-center px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-charcoal-950 font-semibold rounded-lg transition-colors"
                  >
                    <CheckCircle2 size={16} className="mr-2" />
                    Approve & Post
                  </button>
                  <button 
                    onClick={() => handleRegenerate(idx)}
                    className="flex items-center px-4 py-2 bg-charcoal-800 hover:bg-charcoal-700 text-zinc-300 rounded-lg transition-colors border border-charcoal-700"
                  >
                    <RefreshCw size={16} className="mr-2" />
                    Regenerate
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Posted Section (Demo) */}
      {postedPosts.length > 0 && (
        <div className="mt-10 pt-6 border-t border-charcoal-800">
          <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-4">Recently Posted</h3>
          <div className="space-y-3">
            {postedPosts.map((post, idx) => (
              <div key={idx} className="bg-charcoal-950/50 rounded-lg p-4 border border-charcoal-800 text-sm text-zinc-400 opacity-70">
                {post}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
