'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Form, Question } from '@/lib/api';

type BuilderState = {
  form: Form | null;
  activeQuestionId: string | null;
  isLoading: boolean;
  isAddModalOpen: boolean;
  isDeleteModalOpen: boolean;
  questionToDeleteId: string | null;
};

type BuilderAction =
  | { type: 'SET_FORM'; payload: Form }
  | { type: 'SET_ACTIVE_QUESTION'; payload: string | null }
  | { type: 'UPDATE_FORM_TITLE'; payload: string }
  | { type: 'ADD_QUESTION'; payload: Question }
  | { type: 'UPDATE_QUESTION'; payload: Question }
  | { type: 'DELETE_QUESTION'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'REORDER_QUESTIONS'; payload: Question[] }
  | { type: 'SET_ADD_MODAL_OPEN'; payload: boolean }
  | { type: 'SET_DELETE_MODAL'; payload: { isOpen: boolean, questionId?: string | null } };

const initialState: BuilderState = {
  form: null,
  activeQuestionId: null,
  isLoading: true,
  isAddModalOpen: false,
  isDeleteModalOpen: false,
  questionToDeleteId: null,
};

function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
  switch (action.type) {
    case 'SET_FORM':
      return { ...state, form: action.payload, isLoading: false };
    case 'SET_ACTIVE_QUESTION':
      return { ...state, activeQuestionId: action.payload };
    case 'UPDATE_FORM_TITLE':
      if (!state.form) return state;
      return { ...state, form: { ...state.form, title: action.payload } };
    case 'ADD_QUESTION':
      if (!state.form) return state;
      return { 
        ...state, 
        form: { ...state.form, questions: [...(state.form.questions || []), action.payload] },
        activeQuestionId: action.payload.id
      };
    case 'UPDATE_QUESTION':
      if (!state.form) return state;
      return {
        ...state,
        form: {
          ...state.form,
          questions: state.form.questions?.map(q => q.id === action.payload.id ? action.payload : q)
        }
      };
    case 'DELETE_QUESTION':
      if (!state.form) return state;
      return {
        ...state,
        form: {
          ...state.form,
          questions: state.form.questions?.filter(q => q.id !== action.payload)
        },
        activeQuestionId: state.activeQuestionId === action.payload ? null : state.activeQuestionId
      };
    case 'REORDER_QUESTIONS':
      if (!state.form) return state;
      return {
        ...state,
        form: { ...state.form, questions: action.payload }
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ADD_MODAL_OPEN':
      return { ...state, isAddModalOpen: action.payload };
    case 'SET_DELETE_MODAL':
      return { 
        ...state, 
        isDeleteModalOpen: action.payload.isOpen, 
        questionToDeleteId: action.payload.isOpen ? (action.payload.questionId || null) : null 
      };
    default:
      return state;
  }
}

const BuilderContext = createContext<{
  state: BuilderState;
  dispatch: React.Dispatch<BuilderAction>;
} | undefined>(undefined);

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(builderReducer, initialState);
  return (
    <BuilderContext.Provider value={{ state, dispatch }}>
      {children}
    </BuilderContext.Provider>
  );
}

export function useBuilder() {
  const context = useContext(BuilderContext);
  if (context === undefined) {
    throw new Error('useBuilder must be used within a BuilderProvider');
  }
  return context;
}
