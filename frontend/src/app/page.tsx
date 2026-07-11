'use client';

import { useEffect, useState } from 'react';
import api, { Form } from '@/lib/api';
import { 
  Plus, Search, Folder, ChevronDown, ChevronRight, Users, 
  MoreHorizontal, Sparkles, LayoutList, LayoutGrid, X, 
  FileText, BarChart2, Edit2, Copy, Trash2, Globe
} from 'lucide-react';
import Link from 'next/link';
import ComingSoonModal from '@/components/ComingSoonModal';

function FormListItem({ form, fetchForms }: { form: Form, fetchForms: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleAction = async (action: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);

    try {
      if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this form?')) return;
        await api.delete(`/forms/${form.id}`);
        fetchForms();
      } else if (action === 'rename') {
        const newTitle = prompt('Enter new form name:', form.title);
        if (newTitle && newTitle !== form.title) {
          await api.put(`/forms/${form.id}`, { title: newTitle });
          fetchForms();
        }
      } else if (action === 'publish') {
        const newStatus = form.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
        await api.put(`/forms/${form.id}`, { status: newStatus });
        fetchForms();
      } else if (action === 'duplicate') {
        const newFormRes = await api.post('/forms', { title: form.title + ' (Copy)' });
        // Fetch questions from old form
        const oldFormRes = await api.get(`/forms/${form.id}`);
        const questions = oldFormRes.data.questions || [];
        for (const q of questions) {
          await api.post(`/forms/${newFormRes.data.id}/questions`, {
            type: q.type,
            title: q.title,
            description: q.description,
            is_required: q.is_required,
            order_index: q.order_index
          });
        }
        fetchForms();
      }
    } catch (error) {
      console.error(`Failed to ${action} form`, error);
    }
  };

  return (
    <div className="relative group">
      <Link href={`/builder/${form.id}`} className="grid grid-cols-12 gap-4 items-center px-4 py-3 hover:bg-gray-50 rounded-lg transition border border-transparent hover:border-gray-200">
        <div className="col-span-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-500 border border-blue-200 relative">
            <FileText size={16} />
            {form.status === 'PUBLISHED' && (
              <div className="absolute -bottom-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-white" title="Published"></div>
            )}
          </div>
          <span className="text-sm font-medium text-gray-900">{form.title}</span>
        </div>
        <div className="col-span-1 text-center text-sm text-gray-500">{form.response_count || 0}</div>
        <div className="col-span-2 text-center text-sm text-gray-500">-</div>
        <div className="col-span-2 text-center text-sm text-gray-500">
          {new Date(form.updated_at || form.created_at).toLocaleDateString()}
        </div>
        <div className="col-span-1 flex justify-center items-center gap-4 text-gray-400">
          <BarChart2 size={16} />
          <div 
            className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-gray-200 rounded text-gray-600" 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(!menuOpen); }}
          >
            <MoreHorizontal size={16} />
          </div>
        </div>
      </Link>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(false); }}></div>
          <div className="absolute top-10 right-4 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 text-sm">
            <button onClick={(e) => handleAction('publish', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <Globe size={14} /> {form.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
            </button>
            {form.status === 'PUBLISHED' && (
              <button 
                onClick={(e) => {
                  e.preventDefault(); e.stopPropagation(); setMenuOpen(false);
                  navigator.clipboard.writeText(`${window.location.origin}/form/${form.id}`);
                  alert('Public link copied to clipboard!');
                }} 
                className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50"
              >
                <Globe size={14} /> Copy link
              </button>
            )}
            <button 
              onClick={(e) => {
                e.preventDefault(); e.stopPropagation(); setMenuOpen(false);
                window.location.href = `/results/${form.id}`;
              }} 
              className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50"
            >
              <BarChart2 size={14} /> View responses
            </button>
            <button onClick={(e) => handleAction('rename', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <Edit2 size={14} /> Rename
            </button>
            <button onClick={(e) => handleAction('duplicate', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <Copy size={14} /> Duplicate
            </button>
            <div className="h-px bg-gray-100 my-1"></div>
            <button onClick={(e) => handleAction('delete', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [comingSoon, setComingSoon] = useState({ isOpen: false, title: '', message: '' });

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const response = await api.get('/forms');
      setForms(response.data);
    } catch (error) {
      console.error('Failed to fetch forms', error);
    } finally {
      setLoading(false);
    }
  };

  const createForm = async () => {
    try {
      const response = await api.post('/forms', { title: 'New form' });
      window.location.href = `/builder/${response.data.id}`;
    } catch (error) {
      console.error('Failed to create form', error);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      
      {/* Top Notification Bar */}
      <div className="bg-[#f0f9f4] text-[#136043] border-b border-[#cce7d5] py-2 px-4 flex justify-between items-center text-sm">
        <div className="flex items-center gap-2 mx-auto">
          <Sparkles size={16} />
          <span>You've used 10% of your Free plan's 10 responses a month.</span>
          <button className="bg-[#136043] text-white px-3 py-1 rounded-full text-xs font-medium ml-2 hover:bg-[#0c402c]">
            Get more responses
          </button>
        </div>
        <button className="text-[#136043] hover:text-[#0c402c]"><X size={16} /></button>
      </div>

      {/* Top Nav Tabs */}
      <div className="border-b border-gray-200 px-6 flex items-center space-x-6 text-sm">
        <button className="py-3 border-b-2 border-black font-medium text-gray-900 flex items-center gap-2">
          <LayoutList size={16} /> Forms
        </button>
        <button className="py-3 text-gray-500 hover:text-gray-900 flex items-center gap-2" onClick={() => setComingSoon({ isOpen: true, title: 'Contacts', message: 'Manage your respondent contacts and audience in this upcoming feature!' })}>
          <Users size={16} /> Contacts
        </button>
        <button className="py-3 text-gray-500 hover:text-gray-900 flex items-center gap-2" onClick={() => setComingSoon({ isOpen: true, title: 'Automations', message: 'Set up advanced workflows and triggers with our upcoming Automations feature.' })}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Automations
        </button>
        <button className="py-3 text-gray-500 hover:text-gray-900 flex items-center gap-2" onClick={() => setComingSoon({ isOpen: true, title: 'Research Flow', message: 'Research Flow is currently in closed beta. Join the waitlist for early access!' })}>
          <FileText size={16} /> Research Flow <span className="bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded text-[10px] ml-1 uppercase font-semibold">Beta</span>
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar */}
        <div className="w-64 border-r border-gray-200 p-4 flex flex-col space-y-6 overflow-y-auto">
          <button 
            onClick={createForm}
            className="w-full bg-[#191919] text-white py-2.5 rounded-md flex items-center justify-center gap-2 font-medium hover:bg-black transition shadow-sm"
          >
            <Plus size={18} /> Create form
          </button>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search" 
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border-none rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-gray-600 px-2 py-1.5">
              <div className="flex items-center gap-2 text-sm font-medium">
                <LayoutGrid size={16} /> Workspaces
              </div>
              <Plus size={16} className="text-gray-400 cursor-pointer hover:text-gray-600" />
            </div>
            
            <div className="flex items-center justify-between text-gray-600 px-2 py-1.5 mt-2">
              <div className="text-sm font-medium">Private</div>
              <ChevronDown size={14} className="text-gray-400" />
            </div>
            
            <div className="bg-gray-100 rounded-md px-3 py-2 flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-900 font-medium">My workspace</span>
              <span className="text-xs text-gray-500">{forms.length}</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-white">
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-light text-gray-900">My workspace</h1>
              <MoreHorizontal className="text-gray-400 cursor-pointer" size={20} />
              <button className="flex items-center gap-2 text-sm text-gray-600 border border-gray-200 px-3 py-1.5 rounded-full hover:bg-gray-50">
                <Users size={14} /> Invite
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
                Date created <ChevronDown size={14} />
              </button>
              <div className="flex bg-gray-100 rounded-md p-1 border border-gray-200">
                <button className="p-1 bg-white rounded shadow-sm text-gray-800 flex items-center gap-1 px-2 text-xs">
                  <LayoutList size={14} /> List
                </button>
                <button className="p-1 text-gray-500 hover:text-gray-800 flex items-center gap-1 px-2 text-xs">
                  <LayoutGrid size={14} /> Grid
                </button>
              </div>
            </div>
          </div>

          {/* AI Suggestions Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div className="border border-[#e8d5f8] bg-[#faf6ff] rounded-lg p-5 relative overflow-hidden group cursor-pointer hover:border-purple-300 transition">
              <div className="flex gap-3">
                <Sparkles className="text-purple-500 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-gray-800 leading-snug">Create an Understand user challenges and preferences to refine product design and functionality.</p>
              </div>
              <button className="mt-4 border border-gray-300 bg-white text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full hover:bg-gray-50">
                Use this form
              </button>
              <button className="absolute top-3 right-3 text-gray-400 opacity-0 group-hover:opacity-100"><X size={14} /></button>
            </div>
            <div className="border border-[#e8d5f8] bg-[#faf6ff] rounded-lg p-5 relative overflow-hidden group cursor-pointer hover:border-purple-300 transition">
              <div className="flex gap-3">
                <Sparkles className="text-purple-500 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-gray-800 leading-snug">Create a Collect attendees' opinions and suggestions to enhance future events.</p>
              </div>
              <button className="mt-4 border border-gray-300 bg-white text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full hover:bg-gray-50">
                Use this form
              </button>
              <button className="absolute top-3 right-3 text-gray-400 opacity-0 group-hover:opacity-100"><X size={14} /></button>
            </div>
            <div className="border border-[#e8d5f8] bg-[#faf6ff] rounded-lg p-5 relative overflow-hidden group cursor-pointer hover:border-purple-300 transition">
              <div className="flex gap-3">
                <Sparkles className="text-purple-500 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-gray-800 leading-snug">Create a Gather detailed insights on customer satisfaction and service improvement opportunities.</p>
              </div>
              <button className="mt-4 border border-gray-300 bg-white text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full hover:bg-gray-50">
                Use this form
              </button>
              <button className="absolute top-3 right-3 text-gray-400 opacity-0 group-hover:opacity-100"><X size={14} /></button>
            </div>
          </div>

          {/* List Table Header */}
          <div className="grid grid-cols-12 gap-4 text-xs text-gray-500 font-medium border-b border-gray-100 pb-3 px-4">
            <div className="col-span-6"></div>
            <div className="col-span-1 text-center">Responses</div>
            <div className="col-span-2 text-center">Completed</div>
            <div className="col-span-2 text-center">Updated</div>
            <div className="col-span-1 text-center">Integrations</div>
          </div>

          {/* Form List Items */}
          <div className="mt-2 space-y-1">
            {forms.map(form => (
              <FormListItem key={form.id} form={form} fetchForms={fetchForms} />
            ))}
            
            {forms.length === 0 && (
              <div className="text-center py-12 text-sm text-gray-500">
                No forms yet. Click "Create form" to get started.
              </div>
            )}
          </div>

        </div>
      </div>

      <ComingSoonModal 
        isOpen={comingSoon.isOpen} 
        onClose={() => setComingSoon(prev => ({ ...prev, isOpen: false }))} 
        title={comingSoon.title}
        message={comingSoon.message}
      />
    </div>
  );
}
