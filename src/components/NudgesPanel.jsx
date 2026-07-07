import React, { useMemo } from 'react';
import { BellRing, CalendarDays, MessageSquareWarning, HelpCircle, Image as ImageIcon, ArrowRight } from 'lucide-react';

export default function NudgesPanel({ stats }) {
  const nudges = useMemo(() => {
    const list = [];
    
    // Post Nudge
    if (stats.daysSinceLastPost > 7) {
      list.push({
        id: 'posts',
        icon: CalendarDays,
        text: `No posts in ${stats.daysSinceLastPost} days`,
        targetId: 'auto-post',
        color: 'text-rose-400',
        bg: 'bg-rose-500/10'
      });
    }

    // Reviews Nudge
    if (stats.unansweredReviews > 0) {
      list.push({
        id: 'reviews',
        icon: MessageSquareWarning,
        text: `${stats.unansweredReviews} reviews unanswered`,
        targetId: 'reviews',
        color: 'text-amber-400',
        bg: 'bg-amber-400/10'
      });
    }

    // Q&A Nudge
    if (stats.unansweredQuestions > 0) {
      list.push({
        id: 'qa',
        icon: HelpCircle,
        text: `${stats.unansweredQuestions} unanswered questions`,
        targetId: 'qa',
        color: 'text-amber-400',
        bg: 'bg-amber-400/10'
      });
    }

    // Photos Nudge (Mock - persistent for visual purposes)
    list.push({
      id: 'photos',
      icon: ImageIcon,
      text: 'Photos last updated 40 days ago',
      targetId: 'top', // Placeholder target
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    });

    return list;
  }, [stats]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Add a brief highlight effect
      el.classList.add('ring-2', 'ring-emerald-500', 'ring-offset-2', 'ring-offset-charcoal-950');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-emerald-500', 'ring-offset-2', 'ring-offset-charcoal-950');
      }, 2000);
    }
  };

  if (nudges.length === 0) return null;

  return (
    <div className="bg-charcoal-900/60 border border-charcoal-800 rounded-2xl p-6 shadow-sm h-full flex flex-col">
      <h2 className="text-lg font-semibold flex items-center mb-6 text-zinc-100">
        <BellRing size={18} className="mr-2 text-rose-400" />
        Action Nudges
      </h2>
      <div className="flex flex-col gap-4">
        {nudges.map((nudge) => (
          <div key={nudge.id} className="bg-charcoal-950/50 rounded-xl p-4 border border-charcoal-800 flex flex-col group hover:border-charcoal-700 transition-colors">
            <div className="flex items-start mb-3">
              <div className={`p-2 rounded-lg ${nudge.bg} ${nudge.color} mr-3`}>
                <nudge.icon size={18} />
              </div>
              <p className="text-sm text-zinc-300 font-medium leading-tight pt-1 flex-1">
                {nudge.text}
              </p>
            </div>
            <button 
              onClick={() => scrollTo(nudge.targetId)}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center self-end mt-1 transition-colors"
            >
              Fix Now <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
