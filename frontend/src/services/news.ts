import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const newsApi = axios.create({
    baseURL: `${API_BASE_URL}/api/news`,
    headers: { 'Content-Type': 'application/json' },
});

newsApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('flashly_access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface NewsArticle {
    id: number;
    title: string;
    summary: string;
    category: string | null;
    source_url: string;
    source_name: string | null;
    image_url: string | null;
    published_at: string | null;
    key_points?: string[];
}
export async function getArticleById(id: number) {
    const response = await newsApi.get<{ success: boolean; data: NewsArticle }>(`/${id}`);
    return response.data;
}
export interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
}

export interface NewsResponse {
    success: boolean;
    data: NewsArticle[];
    pagination?: PaginationInfo;
}

export async function getNews(params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
}) {
    const response = await newsApi.get<NewsResponse>('', { params });
    return response.data;
}

export async function getCategories() {
    const response = await newsApi.get<{ success: boolean; data: string[] }>('/categories');
    return response.data;
}
export async function saveArticle(articleId: number) {
    const response = await newsApi.post<{ success: boolean; message: string }>(`/${articleId}/save`);
    return response.data;
}

export async function unsaveArticle(articleId: number) {
    const response = await newsApi.delete<{ success: boolean; message: string }>(`/${articleId}/save`);
    return response.data;
}

export async function getSavedArticleIds() {
    const response = await newsApi.get<{ success: boolean; data: number[] }>('/saved/ids');
    return response.data;
}

export async function getSavedArticles() {
    const response = await newsApi.get<NewsResponse>('/saved/list');
    return response.data;
}
export async function markArticleRead(articleId: number) {
    const response = await newsApi.post<{ success: boolean; message: string }>(`/${articleId}/read`);
    return response.data;
}

export async function getReadHistory() {
    const response = await newsApi.get<{ success: boolean; data: (NewsArticle & { read_at: string })[] }>('/history/list');
    return response.data;
}

export async function getReadCount() {
    const response = await newsApi.get<{ success: boolean; data: { count: number } }>('/history/count');
    return response.data;
}

export async function getForYouNews(params?: { page?: number; limit?: number }) {
    const response = await newsApi.get<NewsResponse & { personalized: boolean }>('/for-you', { params });
    return response.data;
}