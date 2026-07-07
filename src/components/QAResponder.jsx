import React, { useState, useEffect } from 'react';
import { HelpCircle, Sparkles, CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { callGemini } from '../lib/geminiHelper';
import mockData from '../data/mockBusiness.json';

export default function QAResponder({ onQaAnswered }) {
  const [qaList, setQaList] = useState([]);

  useEffect(() => {
    // Initialize state with mock data
    const formattedQa = mockData.questionsAndAnswers.map(qa => ({
      ...qa,
      // Status can be: 'answered' (has answer), 'unanswered' (needs answer), 
      // 'generating' (fetching from API), 'reviewing' (draft ready to approve)
      status: qa.answer ? 'answered' : 'unanswered',
      draftAnswer: null
    }));
    setQaList(formattedQa);
  }, []);

  const handleGenerateAnswer = async (qaId, questionText) => {
    setQaList(prev => prev.map(qa => 
      qa.id === qaId ? { ...qa, status: 'generating' } : qa
    ));

    try {
      const context = {
        businessName: mockData.business.name,
        category: mockData.business.category,
        address: mockData.business.address,
        hours: mockData.business.hours,
        question: questionText
      };

      const response = await callGemini('answer_question', context);
      
      if (response && response.answerText) {
        setQaList(prev => prev.map(qa => 
          qa.id === qaId ? { ...qa, status: 'reviewing', draftAnswer: response.answerText } : qa
        ));
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("API Error, falling back to mock response", err);
      // Fallback mock responses based on question content
      let fallback = "Please contact us for more details!";
      if (questionText.toLowerCase().includes("gluten")) {
        fallback = "Yes! We offer a variety of gluten-free pastries, though they are prepared in a shared kitchen.";
      } else if (questionText.toLowerCase().includes("dog")) {
        fallback = "Absolutely! We love dogs. We have outdoor seating where dogs are welcome, and we offer free pup cups.";
      }
      
      await new Promise(resolve => setTimeout(resolve, 1200)); // simulate delay
      setQaList(prev => prev.map(qa => 
        qa.id === qaId ? { ...qa, status: 'reviewing', draftAnswer: fallback } : qa
      ));
    }
  };

  const handleApprove = (qaId) => {
    setQaList(prev => prev.map(qa => {
      if (qa.id === qaId) {
        return { ...qa, status: 'answered', answer: qa.draftAnswer, draftAnswer: null };
      }
      return qa;
    }));
    if (onQaAnswered) onQaAnswered();
  };

  return (
    <div id="qa" className="bg-charcoal-900/60 border border-charcoal-800 rounded-2xl p-8 shadow-sm relative flex flex-col h-full scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center">
            <HelpCircle size={20} className="text-emerald-400 mr-2" />
            Customer Q&A
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            {qaList.filter(qa => qa.status === 'unanswered' || qa.status === 'reviewing').length} questions require your attention.
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {qaList.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 border border-dashed border-charcoal-700 rounded-xl bg-charcoal-950/50">
            No questions asked yet.
          </div>
        ) : (
          qaList.map((qa) => (
            <div 
              key={qa.id} 
              className={`p-5 rounded-xl border transition-all duration-300 ${
                qa.status === 'answered' 
                  ? 'bg-charcoal-900/40 border-charcoal-800 opacity-80' 
                  : 'bg-charcoal-950 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
              }`}
            >
              <div className="flex items-start mb-3">
                <MessageCircleQuestion size={18} className="text-zinc-500 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-zinc-200">{qa.question}</h3>
                  <span className="text-xs text-zinc-500 block mt-1">
                    Asked by {qa.askedBy}
                  </span>
                </div>
              </div>

              {qa.status === 'answered' && (
                <div className="ml-7 mt-2 p-3 bg-charcoal-950 rounded-lg border border-charcoal-800">
                  <p className="text-zinc-400 text-sm">
                    <span className="font-semibold text-zinc-300 block mb-1">Your Answer:</span>
                    {qa.answer}
                  </p>
                </div>
              )}

              {qa.status === 'unanswered' && (
                <div className="ml-7 mt-4">
                  <button 
                    onClick={() => handleGenerateAnswer(qa.id, qa.question)}
                    className="flex items-center px-4 py-2 bg-charcoal-800 hover:bg-charcoal-700 text-emerald-400 text-sm font-semibold rounded-lg transition-colors border border-charcoal-700"
                  >
                    <Sparkles size={16} className="mr-2" />
                    Generate Answer
                  </button>
                </div>
              )}

              {qa.status === 'generating' && (
                <div className="ml-7 mt-4">
                  <div className="p-4 bg-charcoal-900 border border-charcoal-800 rounded-lg relative overflow-hidden animate-pulse">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-charcoal-700"></div>
                    <div className="h-3 bg-charcoal-700 rounded w-1/4 mb-4 pl-2"></div>
                    <div className="h-3 bg-charcoal-700 rounded w-full mb-2 ml-2"></div>
                    <div className="h-3 bg-charcoal-700 rounded w-3/4 ml-2"></div>
                  </div>
                </div>
              )}

              {qa.status === 'reviewing' && (
                <div className="ml-7 mt-4 p-4 bg-charcoal-900 border border-emerald-500/40 rounded-lg relative overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
                  <p className="text-zinc-300 text-sm pl-2 mb-4">
                    <span className="font-semibold text-emerald-400 text-xs uppercase tracking-wider block mb-1">AI Draft</span>
                    {qa.draftAnswer}
                  </p>
                  <div className="pl-2">
                    <button 
                      onClick={() => handleApprove(qa.id)}
                      className="flex items-center px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-charcoal-950 text-sm font-semibold rounded-md transition-colors"
                    >
                      <CheckCircle2 size={16} className="mr-2" />
                      Approve & Publish
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
