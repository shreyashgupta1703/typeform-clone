'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { BuilderProvider, useBuilder } from '@/context/BuilderContext';
import api from '@/lib/api';
import ComingSoonModal from '@/components/ComingSoonModal';
import {
  ChevronRight, Share, User, Settings, Plus, LayoutGrid, 
  AlignLeft, ToggleLeft, Hash, Mail, Calendar, Eye, 
  HelpCircle, MoreHorizontal, MoreVertical, MousePointerSquareDashed,
  Search, Video, Type, CheckSquare, ListOrdered, FileDigit, MessageSquare, ListCollapse, Star, Phone, Trash2,
  ChevronUp, ChevronDown, Copy, X, Link2, Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function BuilderHeader() {
  const { state, dispatch } = useBuilder();
  const formTitle = state.form?.title || 'New form';
  const [linkCopied, setLinkCopied] = useState(false);
  const [publishedFeedback, setPublishedFeedback] = useState(false);
  const [comingSoon, setComingSoon] = useState({ isOpen: false, title: '', message: '' });

  const handleTitleChange = async (e: React.FocusEvent<HTMLSpanElement>) => {
    const newTitle = e.target.innerText;
    if (newTitle !== formTitle && state.form) {
      try {
        await api.put(`/forms/${state.form.id}`, { title: newTitle });
        dispatch({ type: 'UPDATE_FORM_TITLE', payload: newTitle });
      } catch (error) {
        console.error("Failed to update title", error);
      }
    }
  };

  return (
    <>
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 sticky top-0 z-10">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <LayoutGrid size={18} />
          <Link href="/" className="hover:text-black hover:underline cursor-pointer">
            Forms
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span 
            className="font-medium text-gray-900 outline-none hover:bg-gray-100 px-1 rounded cursor-text"
            contentEditable
            suppressContentEditableWarning
            onBlur={handleTitleChange}
          >
            {formTitle}
          </span>
        </div>
        
        <div className="flex items-center space-x-6 text-sm font-medium">
          <button className="text-gray-900 border-b-2 border-black pb-1">Content</button>
          <button className="text-gray-500 hover:text-gray-900" onClick={() => setComingSoon({ isOpen: true, title: 'Workflow', message: 'Build advanced logic and piping with the upcoming Workflow builder.' })}>Workflow</button>
          <button className="text-gray-500 hover:text-gray-900" onClick={() => setComingSoon({ isOpen: true, title: 'Connect', message: 'Integrate with hundreds of apps natively in the upcoming Connect tab.' })}>Connect</button>
        </div>

        <div className="flex items-center space-x-4">
          <a 
            href={`/form/${state.form?.id}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition"
            title="Preview form"
          >
            <Eye size={18} />
          </a>
          {state.form?.status === 'PUBLISHED' ? (
            <>
              <button 
                className="flex items-center gap-2 border border-gray-200 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-50 text-gray-700 transition"
                onClick={async () => {
                  try {
                    await api.put(`/forms/${state.form?.id}`, { status: 'PUBLISHED' });
                    setPublishedFeedback(true);
                    setTimeout(() => setPublishedFeedback(false), 2000);
                  } catch (error) {
                    console.error("Failed to publish edits", error);
                  }
                }}
              >
                <Send size={16} className="text-gray-500" />
                <span>{publishedFeedback ? 'Published!' : 'Publish edits'}</span>
              </button>
              <div className="relative group flex items-center">
                <button 
                  className="flex items-center justify-center w-8 h-8 border border-gray-200 rounded-md text-gray-600 hover:bg-gray-50 hover:text-black transition"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/form/${state.form?.id}`);
                    setLinkCopied(true);
                    setTimeout(() => setLinkCopied(false), 2000);
                  }}
                >
                  <Link2 size={16} />
                </button>
                
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-1.5 bg-[#403746] text-white text-xs font-medium rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50">
                  {linkCopied ? 'Copied!' : 'Copy link'}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-[#403746]"></div>
                </div>
              </div>
            </>
          ) : (
            <button 
              className="flex items-center gap-2 border border-gray-200 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-50 text-gray-700 transition"
              onClick={async () => {
                try {
                  await api.put(`/forms/${state.form?.id}`, { status: 'PUBLISHED' });
                  if (state.form) {
                    dispatch({
                      type: 'SET_FORM',
                      payload: {
                        ...state.form,
                        status: 'PUBLISHED' as const,
                      },
                    });
                  }
                  navigator.clipboard.writeText(`${window.location.origin}/form/${state.form?.id}`);
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 2000);
                } catch (error) {
                  console.error("Failed to publish", error);
                }
              }}
            >
              <Send size={16} className="text-gray-500" />
              <span>{linkCopied ? 'Published & Copied!' : 'Publish'}</span>
            </button>
          )}
          
          <div className="h-4 w-px bg-gray-200 mx-1"></div>
          
          <button className="bg-[#1f7b5d] text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-[#165a44] transition">
            View plans
          </button>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
            <User size={16} className="text-blue-600" />
          </div>
        </div>
      </header>
      <ComingSoonModal 
        isOpen={comingSoon.isOpen} 
        onClose={() => setComingSoon(prev => ({ ...prev, isOpen: false }))} 
        title={comingSoon.title}
        message={comingSoon.message}
      />
    </>
  );
}

function SortableQuestionItem({ q, idx, isActive, onClick }: { q: any, idx: number, isActive: boolean, onClick: () => void }) {
  const { state, dispatch } = useBuilder();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const questions = state.form?.questions || [];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: q.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleAction = async (action: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);

    if (action === 'delete') {
      dispatch({ type: 'SET_DELETE_MODAL', payload: { isOpen: true, questionId: q.id } });
    } else if (action === 'duplicate') {
      try {
        const response = await api.post(`/forms/${state.form?.id}/questions`, {
          type: q.type,
          title: q.title + ' (Copy)',
          description: q.description,
          is_required: q.is_required,
          order_index: questions.length
        });
        dispatch({ type: 'ADD_QUESTION', payload: response.data });
      } catch (error) {
        console.error("Failed to duplicate", error);
      }
    } else if (action === 'up' && idx > 0) {
      const newQuestions = arrayMove(questions, idx, idx - 1);
      dispatch({ type: 'REORDER_QUESTIONS', payload: newQuestions });
      await Promise.all(newQuestions.map((question, index) => api.put(`/questions/${question.id}`, { order_index: index })));
    } else if (action === 'down' && idx < questions.length - 1) {
      const newQuestions = arrayMove(questions, idx, idx + 1);
      dispatch({ type: 'REORDER_QUESTIONS', payload: newQuestions });
      await Promise.all(newQuestions.map((question, index) => api.put(`/questions/${question.id}`, { order_index: index })));
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div 
        onClick={onClick}
        className={cn(
          "w-full flex items-center space-x-2 p-2 rounded-md text-sm text-left transition cursor-pointer pr-8",
          isActive 
            ? "bg-purple-100/50 border border-purple-200 text-purple-900" 
            : "hover:bg-gray-100 text-gray-700 border border-transparent"
        )}
      >
        <div 
          {...attributes} 
          {...listeners} 
          className="bg-purple-100 text-purple-600 w-5 h-5 rounded flex items-center justify-center text-xs font-medium shrink-0 cursor-grab active:cursor-grabbing hover:bg-purple-200"
        >
          {idx + 1}
        </div>
        <span className="truncate flex-1">{q.title || 'Untitled'}</span>
        
        {isActive && (
          <button 
            onClick={(e) => { 
              e.stopPropagation(); 
              const rect = e.currentTarget.getBoundingClientRect();
              setMenuPos({ top: rect.top, left: rect.right + 10 });
              setMenuOpen(!menuOpen); 
            }}
            className="absolute right-2 p-1 text-gray-400 hover:text-gray-700 rounded hover:bg-gray-200/50"
          >
            <MoreVertical size={14} />
          </button>
        )}
      </div>

      {menuOpen && typeof document !== 'undefined' && createPortal(
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}></div>
          <div 
            className="fixed w-40 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 text-sm"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            <button onClick={(e) => handleAction('up', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <ChevronUp size={14} /> Move up
            </button>
            <button onClick={(e) => handleAction('down', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <ChevronDown size={14} /> Move down
            </button>
            <div className="h-px bg-gray-100 my-1"></div>
            <button onClick={(e) => handleAction('duplicate', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
              <Copy size={14} /> Duplicate
            </button>
            <div className="h-px bg-gray-100 my-1"></div>
            <button onClick={(e) => handleAction('delete', e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

function LeftSidebar() {
  const { state, dispatch } = useBuilder();
  const questions = state.form?.questions || [];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = questions.findIndex(q => q.id === active.id);
      const newIndex = questions.findIndex(q => q.id === over.id);
      
      const newQuestions = arrayMove(questions, oldIndex, newIndex);
      dispatch({ type: 'REORDER_QUESTIONS', payload: newQuestions });

      try {
        await Promise.all(newQuestions.map((q, index) => 
          api.put(`/questions/${q.id}`, { order_index: index })
        ));
      } catch (error) {
        console.error("Failed to reorder questions", error);
      }
    }
  };

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-[calc(100vh-56px)] flex flex-col z-10">
      <div className="p-3">
        <button className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-md p-2 text-sm hover:border-gray-300">
          <div className="flex items-center space-x-2">
            <LayoutGrid size={16} className="text-gray-500" />
            <span className="text-gray-700">Universal mode</span>
          </div>
          <ChevronRight size={14} className="text-gray-400 transform rotate-90" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        <div className="text-xs font-semibold text-gray-500 mb-2 uppercase">Pages</div>
        <div className="space-y-1">
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={questions.map(q => q.id)}
              strategy={verticalListSortingStrategy}
            >
              {questions.map((q, idx) => (
                <SortableQuestionItem 
                  key={q.id} 
                  q={q} 
                  idx={idx} 
                  isActive={state.activeQuestionId === q.id}
                  onClick={() => dispatch({ type: 'SET_ACTIVE_QUESTION', payload: q.id })}
                />
              ))}
            </SortableContext>
          </DndContext>
          <button 
            className="w-full flex items-center justify-center space-x-1 p-2 rounded-md text-sm text-gray-500 hover:bg-gray-100 mt-2 border border-dashed border-gray-300"
            onClick={() => dispatch({ type: 'SET_ADD_MODAL_OPEN', payload: true })}
          >
            <Plus size={16} />
            <span>Add content</span>
          </button>
        </div>
      </div>

      <div className="p-3 border-t border-gray-200">
        <div className="text-xs font-semibold text-gray-500 mb-2 uppercase flex justify-between items-center">
          Endings
          <button className="p-1 hover:bg-gray-200 rounded"><Plus size={14} /></button>
        </div>
      </div>
    </div>
  );
}

function RightSidebar() {
  const { state, dispatch } = useBuilder();
  const activeQuestion = state.form?.questions?.find(q => q.id === state.activeQuestionId);

  if (!activeQuestion) {
    return <div className="w-80 bg-white border-l border-gray-200 h-[calc(100vh-56px)]" />;
  }

  const updateField = (field: string, value: any) => {
    dispatch({
      type: 'UPDATE_QUESTION',
      payload: { ...activeQuestion, [field]: value }
    });
    api.put(`/questions/${activeQuestion.id}`, { [field]: value }).catch(err => console.error(err));
  };

  const updateOptionToggle = (key: string, value: boolean) => {
    const currentOptions = activeQuestion.options || {};
    updateField('options', { ...currentOptions, [key]: value });
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 h-[calc(100vh-56px)] flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="font-semibold text-gray-800 flex items-center gap-1">
          Question <HelpCircle size={14} className="text-gray-400"/>
        </h3>
      </div>
      
      <div className="p-4 space-y-6">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Answer</label>
          <div className="w-full flex items-center justify-between bg-gray-50 border border-gray-200 rounded p-2 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <ToggleLeft size={16} />
              <span>{activeQuestion.type.replace('_', ' ')}</span>
            </div>
            <ChevronRight size={14} className="text-gray-400 rotate-90" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Required</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={activeQuestion.is_required}
                onChange={(e) => updateField('is_required', e.target.checked)}
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>
          
          {activeQuestion.type === 'MULTIPLE_CHOICE' && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Multiple selection</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={activeQuestion.options?.multiple_selection || false}
                    onChange={(e) => updateOptionToggle('multiple_selection', e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-emerald-500 after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Randomize</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={activeQuestion.options?.randomize || false}
                    onChange={(e) => updateOptionToggle('randomize', e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-emerald-500 after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">"Other" option</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={activeQuestion.options?.other_option || false}
                    onChange={(e) => updateOptionToggle('other_option', e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-emerald-500 after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 mt-auto">
        <button 
          onClick={() => {
            dispatch({ type: 'SET_DELETE_MODAL', payload: { isOpen: true, questionId: activeQuestion.id } });
          }}
          className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 w-full p-2 rounded transition"
        >
          <Trash2 size={16} />
          Delete Question
        </button>
      </div>
    </div>
  );
}

function Canvas() {
  const { state, dispatch } = useBuilder();
  const activeQuestion = state.form?.questions?.find(q => q.id === state.activeQuestionId);

  return (
    <div className="flex-1 bg-gray-50 flex flex-col relative overflow-hidden">
      <div className="absolute top-4 left-4 flex gap-2">
        <button 
          onClick={() => dispatch({ type: 'SET_ADD_MODAL_OPEN', payload: true })}
          className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-md flex items-center gap-1 shadow-sm hover:bg-gray-800 transition"
        >
          <Plus size={16} />
          Add content
        </button>
        <button className="bg-white text-gray-700 border border-gray-200 text-sm px-3 py-1.5 rounded-md hover:bg-gray-50 transition">
          Design
        </button>
      </div>

      <div className="absolute top-4 right-4 flex items-center bg-white border border-gray-200 rounded-md p-1 shadow-sm text-gray-500">
        <button className="p-1 hover:bg-gray-100 rounded"><Eye size={16} /></button>
        <div className="w-px h-4 bg-gray-200 mx-1"></div>
        <button className="p-1 hover:bg-gray-100 rounded"><Settings size={16} /></button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-12 max-w-3xl mx-auto w-full">
        {activeQuestion ? (
          <div className="w-full text-left">
            <div className="flex items-start gap-2 mb-2">
              <span className="text-blue-600 mt-1 font-medium text-lg">1</span>
              <h2 className="text-2xl font-light text-gray-800 flex-1 outline-none empty:before:content-['Your_question_here'] empty:before:text-gray-300"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => dispatch({type: 'UPDATE_QUESTION', payload: {...activeQuestion, title: e.target.innerText}})}
              >
                {activeQuestion.title}
              </h2>
            </div>
            
            <p className="text-gray-500 text-lg mb-8 ml-5 outline-none empty:before:content-['Description_(optional)'] empty:before:text-gray-300"
               contentEditable
               suppressContentEditableWarning
               onBlur={(e) => dispatch({type: 'UPDATE_QUESTION', payload: {...activeQuestion, description: e.target.innerText}})}
            >
              {activeQuestion.description}
            </p>

            <div className="ml-5">
              {activeQuestion.type === 'MULTIPLE_CHOICE' && (
                <div className="space-y-2">
                  {(activeQuestion.options?.choices || ['Choice 1']).map((choice: string, idx: number) => (
                    <div key={idx} className="bg-blue-50/50 border border-blue-100 rounded-md p-3 text-blue-800 flex items-center gap-2 max-w-md group relative transition-all">
                      <span className="bg-white border border-blue-200 text-blue-600 text-xs w-5 h-5 flex items-center justify-center rounded flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span 
                        className="flex-1 outline-none min-w-[50px] cursor-text" 
                        contentEditable 
                        suppressContentEditableWarning
                        onBlur={(e) => {
                          const newChoices = [...(activeQuestion.options?.choices || ['Choice 1'])];
                          newChoices[idx] = e.target.innerText;
                          const newOptions = { ...(activeQuestion.options || {}), choices: newChoices };
                          dispatch({type: 'UPDATE_QUESTION', payload: {...activeQuestion, options: newOptions}});
                          api.put(`/questions/${activeQuestion.id}`, { options: newOptions }).catch(console.error);
                        }}
                      >{choice}</span>
                      <button 
                        onClick={() => {
                          const newChoices = (activeQuestion.options?.choices || ['Choice 1']).filter((_: any, i: number) => i !== idx);
                          const newOptions = { ...(activeQuestion.options || {}), choices: newChoices.length ? newChoices : ['Choice 1'] };
                          dispatch({type: 'UPDATE_QUESTION', payload: {...activeQuestion, options: newOptions}});
                          api.put(`/questions/${activeQuestion.id}`, { options: newOptions }).catch(console.error);
                        }}
                        className="opacity-0 group-hover:opacity-100 absolute right-2 text-red-400 hover:text-red-600 p-1 bg-white/80 rounded"
                        title="Delete choice"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      const newChoices = [...(activeQuestion.options?.choices || ['Choice 1']), `Choice ${(activeQuestion.options?.choices?.length || 1) + 1}`];
                      const newOptions = { ...(activeQuestion.options || {}), choices: newChoices };
                      dispatch({type: 'UPDATE_QUESTION', payload: {...activeQuestion, options: newOptions}});
                      api.put(`/questions/${activeQuestion.id}`, { options: newOptions }).catch(console.error);
                    }}
                    className="text-blue-500 hover:text-blue-700 text-sm font-medium mt-2 flex items-center gap-1 p-1"
                  >
                    + Add choice
                  </button>
                </div>
              )}
              {activeQuestion.type === 'SHORT_TEXT' && (
                <div className="border-b border-gray-300 py-2 text-gray-400 max-w-md">Type your answer here...</div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-gray-400 text-center">
            <MousePointerSquareDashed size={48} className="mx-auto mb-4 opacity-50" />
            <p>Select or add a page to edit</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AddElementModal() {
  const { state, dispatch } = useBuilder();
  
  if (!state.isAddModalOpen) return null;

  const handleAdd = async (type: string, title: string) => {
    try {
      const payload: any = {
        type,
        title,
        is_required: false,
        order_index: state.form?.questions?.length || 0
      };
      
      if (type === 'MULTIPLE_CHOICE' || type === 'DROPDOWN') {
        payload.options = { choices: ['Choice 1', 'Choice 2'] };
      }
      
      const response = await api.post(`/forms/${state.form?.id}/questions`, payload);
      dispatch({ type: 'ADD_QUESTION', payload: response.data });
      dispatch({ type: 'SET_ADD_MODAL_OPEN', payload: false });
    } catch (error) {
      console.error("Failed to add question", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[600px] flex flex-col">
        <div className="flex border-b border-gray-200 text-sm font-medium text-gray-500">
          <button className="px-6 py-4 border-b-2 border-black text-black">Add form elements</button>
          <button className="px-6 py-4 hover:text-gray-900">Import questions</button>
          <button className="px-6 py-4 hover:text-gray-900">Create with AI</button>
          <button 
            className="ml-auto p-4 hover:bg-gray-50"
            onClick={() => dispatch({ type: 'SET_ADD_MODAL_OPEN', payload: false })}
          >
            &times;
          </button>
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 border-r border-gray-200 p-4 space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search form elements" 
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Recommended</h4>
              <div className="space-y-1">
                <button onClick={() => handleAdd('SHORT_TEXT', 'Short Text')} className="w-full flex items-center gap-2 p-2 rounded hover:bg-gray-50 text-sm text-gray-700">
                  <Type size={16} className="text-blue-500" /> Short Text
                </button>
                <button onClick={() => handleAdd('LONG_TEXT', 'Long Text')} className="w-full flex items-center gap-2 p-2 rounded hover:bg-gray-50 text-sm text-gray-700">
                  <AlignLeft size={16} className="text-blue-500" /> Long Text
                </button>
                <button onClick={() => handleAdd('MULTIPLE_CHOICE', 'Multiple Choice')} className="w-full flex items-center gap-2 p-2 rounded hover:bg-gray-50 text-sm text-gray-700">
                  <ListOrdered size={16} className="text-purple-500" /> Multiple Choice
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-3 gap-8">
              
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">Contact Info & Data</h4>
                <div className="space-y-2">
                  <button onClick={() => handleAdd('EMAIL', 'Email')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <Mail size={16} className="text-pink-500"/> Email
                  </button>
                  <button onClick={() => handleAdd('NUMBER', 'Number')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <Hash size={16} className="text-pink-500"/> Number
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">Choice</h4>
                <div className="space-y-2">
                  <button onClick={() => handleAdd('MULTIPLE_CHOICE', 'Multiple Choice')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <ListOrdered size={16} className="text-purple-500"/> Multiple Choice
                  </button>
                  <button onClick={() => handleAdd('DROPDOWN', 'Dropdown')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <ListCollapse size={16} className="text-purple-500"/> Dropdown
                  </button>
                  <button onClick={() => handleAdd('YES_NO', 'Yes/No')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <CheckSquare size={16} className="text-purple-500"/> Yes/No
                  </button>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">Rating & ranking</h4>
                <div className="space-y-2">
                  <button onClick={() => handleAdd('RATING', 'Rating')} className="flex items-center gap-2 text-sm text-gray-600 hover:text-black w-full text-left p-1 rounded hover:bg-gray-50">
                    <Star size={16} className="text-green-500"/> Rating
                  </button>
                </div>
              </div>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BuilderContent() {
  const { state, dispatch } = useBuilder();
  const params = useParams();
  const formId = params.id as string;

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await api.get(`/forms/${formId}`);
        dispatch({ type: 'SET_FORM', payload: response.data });
        if (response.data.questions?.length > 0) {
          dispatch({ type: 'SET_ACTIVE_QUESTION', payload: response.data.questions[0].id });
        }
      } catch (error) {
        console.error("Failed to load form", error);
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    fetchForm();
  }, [formId, dispatch]);

  if (state.isLoading) {
    return <div className="h-screen flex items-center justify-center">Loading builder...</div>;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      <BuilderHeader />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <Canvas />
        <RightSidebar />
      </div>
      <AddElementModal />
      <DeleteQuestionModal />
    </div>
  );
}

function DeleteQuestionModal() {
  const { state, dispatch } = useBuilder();
  if (!state.isDeleteModalOpen) return null;

  const handleDelete = async () => {
    if (!state.questionToDeleteId) return;
    try {
      await api.delete(`/questions/${state.questionToDeleteId}`);
      dispatch({ type: 'DELETE_QUESTION', payload: state.questionToDeleteId });
      dispatch({ type: 'SET_DELETE_MODAL', payload: { isOpen: false } });
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const closeModal = () => dispatch({ type: 'SET_DELETE_MODAL', payload: { isOpen: false } });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[480px] p-6 relative">
        <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition">
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-medium text-gray-900 mb-6">Delete question with responses?</h2>
        
        <div className="text-gray-700 text-sm space-y-4 mb-8">
          <p>This will also delete:</p>
          <ul className="list-disc pl-5 space-y-1 ml-4 text-gray-600">
            <li>All responses to this question</li>
          </ul>
          
          <p className="pt-2 text-gray-600">
            Need your data? <a href={`/results/${state.form?.id}`} className="underline hover:text-gray-900">Download your responses</a> before deleting.
          </p>
        </div>

        <div className="flex justify-between items-center bg-gray-50/50 -mx-6 -mb-6 p-4 rounded-b-xl border-t border-gray-100 mt-2">
          <button 
            onClick={closeModal} 
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition"
          >
            Cancel
          </button>
          <button 
            onClick={handleDelete}
            className="px-5 py-2.5 bg-[#cd4235] text-white text-sm font-medium rounded-md hover:bg-[#b53a2f] transition shadow-sm"
          >
            Delete question with responses
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <BuilderProvider>
      <BuilderContent />
    </BuilderProvider>
  );
}
