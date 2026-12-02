export const CLIENT_URL = import.meta.env.VITE_CLIENT_URL || 'http://localhost:5173';

export const DEFAULT_API_BASE = `${window.location.protocol}//${window.location.hostname}:3001/api`;
export const API_BASE = import.meta.env.VITE_API_BASE || DEFAULT_API_BASE;