import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

export interface Form {
  id: string;
  title: string;
  status: 'DRAFT' | 'PUBLISHED';
  created_at: string;
  updated_at: string;
  response_count?: number;
  questions?: Question[];
}

export interface Question {
  id: string;
  form_id: string;
  type: 'SHORT_TEXT' | 'LONG_TEXT' | 'MULTIPLE_CHOICE' | 'DROPDOWN' | 'EMAIL' | 'NUMBER' | 'YES_NO' | 'RATING';
  title: string;
  description?: string;
  is_required: boolean;
  order_index: number;
  options?: any;
}
