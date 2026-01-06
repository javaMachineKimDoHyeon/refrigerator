// src/lib/api.ts
import axios from 'axios'

export const api = axios.create({
  baseURL: '/api', // Vite 프록시 덕분에 이걸로 충분
  timeout: 10000,
})
