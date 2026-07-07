import React, { useMemo, useState } from 'react';
import { MessageSquareWarning, HelpCircle, CalendarDays, TrendingUp } from 'lucide-react';
import mockData from '../data/mockBusiness.json';
import AutoPostGenerator from './AutoPostGenerator';
import ReviewResponder from './ReviewResponder';
import QAResponder from './QAResponder';
import NudgesPanel from './NudgesPanel';
import WeeklyDigest from './WeeklyDigest';

// Calculate days between two dates
const getDaysSince = (dateString) => {
  const past = new Date(dateString);
  const now = new Date('2026-07-07T22:00:00Z'); // Fixed current date for mock context
  const diffTime = Math.abs(now - past);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const CircularProgress = ({ score }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorClass = 'text-emerald-500';
  let trackClass = 'text-emerald-500/10';
  if (score < 50) {
    colorClass = 'text-rose-500';
    trackClass = 'text-rose-500/10';
  } else if (score < 80) {
    colorClass = 'text-amber-400';
    trackClass = 'text-amber-400/10';
  }

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle
          className={trackClass}
          strokeWidth="8"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="64"
          cy="64"
        />
        <circle
          className={`${colorClass} transition-all duration-1000 ease-out`}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="64"
          cy="64"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center transition-all duration-500">
        <span className="text-4xl font-bold tracking-tighter">{score}</span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Health</span>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, subtitle, isWarning }) => {
  return (
    <div className="relative overflow-hidden bg-charcoal-900/80 backdrop-blur-md rounded-2xl p-6 border border-charcoal-800 shadow-[0_8px_30px_rgb(0,0,0,0.12)] group hover:border-charcoal-700 transition-all duration-500">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 transition-all duration-1000 group-hover:opacity-40 ${isWarning ? 'bg-rose-500' : 'bg-emerald-500'}`} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-charcoal-950 rounded-xl border border-charcoal-800 transition-colors duration-500">
            <Icon size={22} className={`transition-colors duration-500 ${isWarning ? 'text-rose-400' : 'text-emerald-400'}`} />
          </div>
          <span className={`text-3xl font-bold transition-colors duration-500 text-zinc-100`}>
            {value}
          </span>
        </div>
        <div>
          <h3 className="text-zinc-300 font-semibold text-lg">{title}</h3>
          <p className="text-sm text-zinc-500 mt-1">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [fixedPostsCount, setFixedPostsCount] = useState(0);
  const [fixedReviewsCount, setFixedReviewsCount] = useState(0);
  const [fixedQaCount, setFixedQaCount] = useState(0);

  const stats = useMemo(() => {
    const latestPost = [...mockData.posts].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    const initialDaysSinceLastPost = latestPost ? getDaysSince(latestPost.date) : 0;
    const initialUnansweredReviews = mockData.reviews.filter(r => !r.responded).length;
    const initialUnansweredQuestions = mockData.questionsAndAnswers.filter(q => q.answer === null).length;

    const daysSinceLastPost = fixedPostsCount > 0 ? 0 : initialDaysSinceLastPost;
    const unansweredReviews = Math.max(0, initialUnansweredReviews - fixedReviewsCount);
    const unansweredQuestions = Math.max(0, initialUnansweredQuestions - fixedQaCount);

    let score = 100;
    const postPenalty = Math.max(0, (daysSinceLastPost - 7) * 2);
    score -= postPenalty;
    score -= (unansweredReviews * 5);
    score -= (unansweredQuestions * 5);
    score = Math.max(0, Math.min(100, score));

    return { daysSinceLastPost, unansweredReviews, unansweredQuestions, score };
  }, [fixedPostsCount, fixedReviewsCount, fixedQaCount]);

  const isHealthy = stats.score >= 80;

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      {/* Dashboard Header */}
      <div className="bg-charcoal-900/40 border-b border-charcoal-800/60 p-8 pb-10 transition-colors duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 max-w-[1400px] mx-auto">
          <div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-4 border transition-colors duration-500 ${isHealthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
              <TrendingUp size={14} className="mr-2" />
              {isHealthy ? 'Profile Optimized' : 'Action Required'}
            </div>
            <h1 className="text-4xl font-bold text-zinc-50 tracking-tight mb-2">
              {mockData.business.name}
            </h1>
            <p className="text-zinc-400 text-lg flex items-center transition-colors duration-500">
              <span className={`inline-block w-2 h-2 rounded-full mr-2 shadow-lg transition-colors duration-500 ${isHealthy ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'}`}></span>
              {isHealthy ? 'Everything is looking great' : 'Profile needs attention'}
            </p>
          </div>
          
          <div className="flex items-center bg-charcoal-950/50 p-4 pr-8 rounded-3xl border border-charcoal-800/80 shadow-inner">
            <CircularProgress score={stats.score} />
            <div className="ml-4 max-w-[200px]">
              <h3 className="text-xl font-semibold mb-1">Profile Health</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {isHealthy ? 'Your profile is highly optimized and active.' : 'Your score is dropping. Address the pending items below.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid and Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard 
              title="Days since last post" 
              value={stats.daysSinceLastPost} 
              subtitle={stats.daysSinceLastPost === 0 ? "You've posted today!" : "Regular posts keep your profile active."}
              icon={CalendarDays}
              isWarning={stats.daysSinceLastPost > 7}
            />
            <StatCard 
              title="Unanswered Reviews" 
              value={stats.unansweredReviews} 
              subtitle={stats.unansweredReviews === 0 ? "All caught up!" : "Engage with customers to build trust."}
              icon={MessageSquareWarning}
              isWarning={stats.unansweredReviews > 0}
            />
            <StatCard 
              title="Unanswered Q&A" 
              value={stats.unansweredQuestions} 
              subtitle={stats.unansweredQuestions === 0 ? "All caught up!" : "Provide answers before others do."}
              icon={HelpCircle}
              isWarning={stats.unansweredQuestions > 0}
            />
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Tools Area */}
            <div className="flex-1 flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px]">
                <AutoPostGenerator onPostApproved={() => setFixedPostsCount(p => p + 1)} />
                <ReviewResponder onReviewAnswered={() => setFixedReviewsCount(p => p + 1)} />
              </div>
              <div className="grid grid-cols-1 gap-6 min-h-[400px]">
                <QAResponder onQaAnswered={() => setFixedQaCount(p => p + 1)} />
              </div>
              <WeeklyDigest />
            </div>

            {/* Right Sidebar - Nudges */}
            <div className="w-full xl:w-80 flex-shrink-0">
              <NudgesPanel stats={stats} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
