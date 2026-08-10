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
}

export interface NewsResponse {
    success: boolean;
    data: NewsArticle[];
}

export async function getNews() {
    const response = await newsApi.get<NewsResponse>('');
    return response.data;
}