import axios from 'axios';
import { config } from './config';

const API_BASE = config.api.baseUrl;

export const api = {
  // 搜索动画
  searchAnime: async (keyword, limit = 20, offset = 0) => {
    const response = await axios.get(`${API_BASE}/anime/search`, {
      params: { keyword, limit, offset }
    });
    return response.data;
  },

  // 获取正在看的动画
  getWatchingAnime: async (username = '-') => {
    const response = await axios.get(`${API_BASE}/anime/watching/${username}`);
    return response.data;
  },

  // 添加到收藏
  addToWatching: async (subjectId, rate = null, comment = null) => {
    const response = await axios.post(`${API_BASE}/anime/watching`, {
      subjectId,
      rate,
      comment
    });
    return response.data;
  },

  // 获取动画详情
  getAnimeDetail: async (subjectId) => {
    const response = await axios.get(`${API_BASE}/anime/detail/${subjectId}`);
    return response.data;
  }
};
