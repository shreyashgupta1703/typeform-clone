'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import api, { Form, Question } from '@/lib/api';
import { Check, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PublicFormPage() {
  const params = useParams();
  const formId = params.id as string;

  const [form, setForm] = useState<Form | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  // References to input elements to auto-focus when question mounts
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await api.get(`/forms/${formId}`);
        setForm(response.data);
      } catch (error) {
        console.error("Failed to load form", error);
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  useEffect(() => {
    // Focus the input whenever the current question changes
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300); // Wait for transition
    }
  }, [currentIdx]);

  useEffect(() => {
    // Keyboard navigation
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIdx, form, answers]);

  const questions = form?.questions || [];
  
  // Safe bounds check in case questions were deleted while viewing
  useEffect(() => {
    if (questions.length > 0 && currentIdx >= questions.length) {
      setCurrentIdx(questions.length - 1);
    }
  }, [questions.length, currentIdx]);

  const currentQuestion = questions[currentIdx];

  const handleNext = () => {
    if (!currentQuestion) return;
    
    // Validation
    const answer = answers[currentQuestion.id];
    if (currentQuestion.is_required) {
      if (!answer || (Array.isArray(answer) && answer.length === 0)) {
        // Basic validation UI feedback could go here
        return; 
      }
    }

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        answers: Object.entries(answers).map(([qId, val]) => ({
          question_id: qId,
          value: val
        }))
      };
      await api.post(`/forms/${formId}/responses`, payload);
      setIsSubmitted(true);
    } catch (error) {
      console.error("Failed to submit", error);
    }
  };

  const setAnswer = (val: any) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: val
    }));
  };

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-white text-gray-400">Loading form...</div>;
  }

  if (!form || questions.length === 0) {
    return <div className="h-screen w-screen flex items-center justify-center bg-white">Form not found or empty.</div>;
  }

  if (isSubmitted) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white text-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md"
        >
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={32} />
          </div>
          <h1 className="text-3xl font-light text-gray-900 mb-2">Thank you!</h1>
          <p className="text-gray-500 text-lg">Your response has been recorded.</p>
        </motion.div>
      </div>
    );
  }

  const progress = ((currentIdx) / questions.length) * 100;

  if (!currentQuestion) {
    return <div className="h-screen w-screen flex items-center justify-center bg-white">Loading question...</div>;
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-white text-gray-900 flex flex-col relative font-sans">
      
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 h-1 bg-blue-600 transition-all duration-500 ease-out z-10" style={{ width: `${progress}%` }} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full text-left"
          >
            <div className="flex items-start gap-4 mb-2">
              <span className="text-blue-600 mt-1 font-semibold text-xl flex-shrink-0 flex items-center gap-1">
                {currentIdx + 1}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 opacity-50 ml-1"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </span>
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-light mb-2">
                  {currentQuestion.title}
                  {currentQuestion.is_required && <span className="text-red-500 ml-2">*</span>}
                </h1>
                {currentQuestion.description && (
                  <p className="text-gray-500 text-lg md:text-xl mb-8">{currentQuestion.description}</p>
                )}

                <div className="mt-8 max-w-xl">
                  {currentQuestion.type === 'SHORT_TEXT' && (
                    <input
                      ref={inputRef as any}
                      type="text"
                      className="w-full text-2xl md:text-3xl text-blue-600 border-b-2 border-blue-200 focus:border-blue-600 outline-none bg-transparent py-2 placeholder:text-blue-200 transition-colors"
                      placeholder="Type your answer here..."
                      value={answers[currentQuestion.id] || ''}
                      onChange={e => setAnswer(e.target.value)}
                    />
                  )}
                  
                  {currentQuestion.type === 'LONG_TEXT' && (
                    <textarea
                      ref={inputRef as any}
                      rows={3}
                      className="w-full text-xl md:text-2xl text-blue-600 border-b-2 border-blue-200 focus:border-blue-600 outline-none bg-transparent py-2 placeholder:text-blue-200 transition-colors resize-none"
                      placeholder="Type your answer here..."
                      value={answers[currentQuestion.id] || ''}
                      onChange={e => setAnswer(e.target.value)}
                    />
                  )}

                  {currentQuestion.type === 'MULTIPLE_CHOICE' && (
                    <div className="space-y-3">
                      {(currentQuestion.options?.choices || ['Choice 1']).map((opt: string, i: number) => {
                        const isMulti = currentQuestion.options?.multiple_selection;
                        const currentAns = answers[currentQuestion.id];
                        const isSelected = isMulti 
                          ? Array.isArray(currentAns) && currentAns.includes(opt)
                          : currentAns === opt;
                        const letter = String.fromCharCode(65 + i);
                        return (
                          <div 
                            key={i}
                            onClick={() => {
                              if (isMulti) {
                                const currentArr = Array.isArray(currentAns) ? currentAns : [];
                                if (currentArr.includes(opt)) {
                                  setAnswer(currentArr.filter(x => x !== opt));
                                } else {
                                  setAnswer([...currentArr, opt]);
                                }
                              } else {
                                setAnswer(opt);
                                setTimeout(handleNext, 400); // Auto-advance for single choice
                              }
                            }}
                            className={cn(
                              "flex items-center gap-3 p-3 rounded-md border-2 cursor-pointer transition-all duration-200 transform hover:translate-x-1",
                              isSelected ? "border-blue-600 bg-blue-50/50" : "border-transparent bg-blue-50/30 hover:bg-blue-50"
                            )}
                          >
                            <div className={cn(
                              "w-6 h-6 flex items-center justify-center rounded text-xs font-bold border",
                              isSelected ? "bg-blue-600 text-white border-blue-600" : "bg-white text-blue-600 border-blue-200"
                            )}>
                              {letter}
                            </div>
                            <span className={cn("text-lg", isSelected ? "text-blue-900 font-medium" : "text-blue-800")}>{opt}</span>
                            {isSelected && <Check size={18} className="ml-auto text-blue-600" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {currentQuestion.type === 'RATING' && (
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => {
                        const isSelected = answers[currentQuestion.id] === num.toString();
                        return (
                          <button
                            key={num}
                            onClick={() => {
                              setAnswer(num.toString());
                              setTimeout(handleNext, 400);
                            }}
                            className={cn(
                              "w-12 h-14 rounded border flex items-center justify-center text-xl transition-all",
                              isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-blue-200 bg-blue-50 text-blue-600 hover:border-blue-600 hover:bg-blue-100"
                            )}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* OK Button */}
                <div className="mt-8 flex items-center gap-4">
                  <button
                    onClick={handleNext}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-md text-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition transform active:scale-95"
                  >
                    {currentIdx === questions.length - 1 ? 'Submit' : 'OK'} <Check size={20} />
                  </button>
                  <span className="text-xs text-gray-400">press <strong>Enter ↵</strong></span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Fixed Navigation Bottom Right */}
      <div className="absolute bottom-6 right-6 flex items-center bg-gray-900 rounded-md shadow-lg overflow-hidden text-white">
        <button 
          onClick={handlePrev} 
          disabled={currentIdx === 0}
          className="p-3 hover:bg-gray-700 disabled:opacity-50 disabled:hover:bg-gray-900 transition border-r border-gray-700"
        >
          <ChevronUp size={20} />
        </button>
        <button 
          onClick={handleNext}
          className="p-3 hover:bg-gray-700 transition"
        >
          <ChevronDown size={20} />
        </button>
      </div>

      <div className="absolute bottom-6 left-6 text-sm text-gray-400 font-medium tracking-wide">
        Powered by <strong className="text-gray-900">Typeform Clone</strong>
      </div>
    </div>
  );
}
