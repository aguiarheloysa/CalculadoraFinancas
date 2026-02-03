import axios from 'axios';
import type { Transaction, People, Category, PeopleReportDTO, CategoryReportDTO } from './types';

const API_BASE = 'http://127.0.0.1:5199/api';

const api = axios.create({
    baseURL: API_BASE,
});

export const getTransactions = () => api.get<Transaction[]>('/transaction');
export const createTransaction = (data: Omit<Transaction, 'id'>) => api.post('/transaction', data);
export const deleteTransaction = (id: number) => api.delete(`/transaction/${id}`);

export const getPeople = () => api.get<People[]>('/people');
export const getPersonByName = (name: string) => api.get<People>(`/people/name/${encodeURIComponent(name)}`);
export const createPerson = (data: Omit<People, 'id'>) => api.post<People>('/people', data);
export const updatePerson = (id: number, data: People) => api.put(`/people/${id}`, data);
export const deletePerson = (id: number) => api.delete(`/people/${id}`);
export const getCategories = () => api.get<Category[]>('/category');
export const createCategory = (data: Omit<Category, 'id'>) => api.post<Category>('/category', data);

export const getPeopleReport = () => api.get<PeopleReportDTO>('/report/people');
export const getCategoryReport = () => api.get<CategoryReportDTO>('/report/categories');

export default api;
