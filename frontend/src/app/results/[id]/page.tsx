'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { 
  ChevronLeft, BarChart2, List, Calendar, 
  Users, Clock, MousePointerSquareDashed
} from 'lucide-react';
function timeAgo(date: Date) {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [form, setForm] = useState<any>(null);
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'responses'>('summary');

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [formRes, responsesRes] = await Promise.all([
        api.get(`/forms/${id}`),
        api.get(`/forms/${id}/responses`)
      ]);
      setForm(formRes.data);
      setResponses(responsesRes.data);
    } catch (error) {
      console.error("Failed to fetch results", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center font-sans">Loading results...</div>;
  }

  if (!form) {
    return <div className="flex h-screen items-center justify-center font-sans">Form not found</div>;
  }

  const questions = form.questions || [];
  
  // Metrics calculation
  const totalResponses = responses.length;
  const latestResponse = responses.length > 0 
    ? new Date(Math.max(...responses.map((r: any) => new Date(r.submitted_at).getTime()))) 
    : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 sticky top-0 z-10">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center text-gray-500 hover:text-black transition mr-4"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{form.title}</span>
          <span className="text-gray-400">/</span>
          <span className="text-gray-600">Results</span>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-8">
        <div className="flex space-x-8">
          <button 
            className={`py-4 border-b-2 text-sm font-medium transition ${activeTab === 'summary' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
            onClick={() => setActiveTab('summary')}
          >
            <div className="flex items-center gap-2"><BarChart2 size={16} /> Summary</div>
          </button>
          <button 
            className={`py-4 border-b-2 text-sm font-medium transition ${activeTab === 'responses' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
            onClick={() => setActiveTab('responses')}
          >
            <div className="flex items-center gap-2"><List size={16} /> Responses</div>
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 p-8 max-w-6xl mx-auto w-full">
        {activeTab === 'summary' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-light text-gray-900 mb-6">Metrics Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium text-sm">
                  <Users size={16} /> Total Responses
                </div>
                <div className="text-4xl font-light text-black">{totalResponses}</div>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium text-sm">
                  <Calendar size={16} /> Form Created
                </div>
                <div className="text-xl font-light text-black mt-1">
                  {new Date(form.created_at).toLocaleDateString()}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium text-sm">
                  <Clock size={16} /> Latest Response
                </div>
                <div className="text-xl font-light text-black mt-1">
                  {latestResponse ? timeAgo(latestResponse) : 'Never'}
                </div>
              </div>
            </div>

            {totalResponses === 0 && (
              <div className="mt-12 text-center p-12 bg-white rounded-xl border border-dashed border-gray-300">
                <MousePointerSquareDashed size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">Waiting for responses</h3>
                <p className="text-gray-500 mt-1">Share your form to start collecting data.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'responses' && (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            {totalResponses === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-500">No responses recorded yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                    <tr>
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Submitted At</th>
                      {questions.map((q: any) => (
                        <th key={q.id} className="px-6 py-4 font-medium min-w-[200px]">
                          {q.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {responses.map((response: any) => (
                      <tr key={response.id} className="hover:bg-gray-50/50 transition">
                        <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                          {new Date(response.submitted_at).toLocaleString()}
                        </td>
                        {questions.map((q: any) => {
                          const answer = response.answers.find((a: any) => a.question_id === q.id);
                          
                          let displayValue = '-';
                          if (answer) {
                            if (Array.isArray(answer.value)) {
                              displayValue = answer.value.join(', ');
                            } else {
                              displayValue = String(answer.value);
                            }
                          }
                          
                          return (
                            <td key={q.id} className="px-6 py-4 text-gray-900 max-w-xs truncate" title={displayValue}>
                              {displayValue}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
