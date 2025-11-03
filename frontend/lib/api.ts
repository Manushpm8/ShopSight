/**
 * API Client for ShopSight Backend
 */
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Product {
  article_id: string;
  name: string;
  product_type: string;
  product_group: string;
  color?: string;
  section?: string;
  description?: string;
  image_url?: string;
}

export interface SearchResult {
  products: Product[];
  query_interpretation: string;
  total_results: number;
}

export interface SalesDataPoint {
  date: string;
  sales_count: number;
  revenue: number;
}

export interface SalesHistory {
  article_id: string;
  product_name: string;
  data_points: SalesDataPoint[];
  total_sales: number;
  total_revenue: number;
  date_range: {
    start: string;
    end: string;
  };
  is_augmented?: boolean;
  augmentation_reason?: string;
}

export interface Insight {
  type: string;
  title: string;
  description: string;
  confidence: number;
  metadata?: Record<string, any>;
}

export interface InsightsResponse {
  article_id: string;
  insights: Insight[];
  summary: string;
  generated_at: string;
}

export interface ForecastDataPoint {
  date: string;
  predicted_sales: number;
  confidence_lower: number;
  confidence_upper: number;
}

export interface ForecastResponse {
  article_id: string;
  forecast_points: ForecastDataPoint[];
  method: string;
}

export interface CustomerSegment {
  segment_name: string;
  percentage: number;
  characteristics: string[];
  avg_purchase_value: number;
}

export interface SegmentationResponse {
  article_id: string;
  segments: CustomerSegment[];
  method: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentRequest {
  article_id: string;
  question: string;
  conversation_history: Message[];
}

export interface AgentResponse {
  answer: string;
  context_used: Record<string, any>;
}

// API Functions
export const searchProducts = async (query: string, limit: number = 10): Promise<SearchResult> => {
  const response = await api.post('/api/search/', { query, limit });
  return response.data;
};

export const getSalesHistory = async (
  articleId: string,
  granularity: 'day' | 'week' | 'month' = 'week'
): Promise<SalesHistory> => {
  const response = await api.get(`/api/analytics/sales/${articleId}`, {
    params: { granularity },
  });
  return response.data;
};

export const getInsights = async (articleId: string): Promise<InsightsResponse> => {
  const response = await api.get(`/api/insights/${articleId}`);
  return response.data;
};

export const getForecast = async (articleId: string, days: number = 30): Promise<ForecastResponse> => {
  const response = await api.get(`/api/analytics/forecast/${articleId}`, {
    params: { days },
  });
  return response.data;
};

export const getSegments = async (articleId: string): Promise<SegmentationResponse> => {
  const response = await api.get(`/api/analytics/segments/${articleId}`);
  return response.data;
};

export const askAgent = async (
  articleId: string,
  question: string,
  conversationHistory: Message[] = []
): Promise<AgentResponse> => {
  const response = await api.post('/api/agent/ask', {
    article_id: articleId,
    question,
    conversation_history: conversationHistory,
  });
  return response.data;
};

export default api;

