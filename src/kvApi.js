import axios from 'axios';
import { config } from './config';

const KV_API_BASE = config.kv.baseUrl;
const KV_PASSWORD = config.kv.password;

export const kvApi = {
  // 获取番剧的所有观看链接
  getAnimeLinks: async (subjectId) => {
    try {
      const response = await axios.get(
        `${KV_API_BASE}/bgm_links_${subjectId}`,
        { params: { password: KV_PASSWORD } }
      );
      return JSON.parse(response.data.data.value || '{"links":[]}');
    } catch (error) {
      // 如果键不存在，返回空链接列表
      if (error.response?.status === 404) {
        return { links: [] };
      }
      throw error;
    }
  },

  // 保存番剧的观看链接
  saveAnimeLinks: async (subjectId, subjectName, links) => {
    const data = {
      subject_id: subjectId,
      subject_name: subjectName,
      links: links,
      updated_at: new Date().toISOString()
    };
    
    console.log('Saving to KV:', `bgm_links_${subjectId}`, data);
    
    const response = await axios.put(
      `${KV_API_BASE}/bgm_links_${subjectId}`,
      { value: JSON.stringify(data) },
      { params: { password: KV_PASSWORD } }
    );
    
    console.log('KV save response:', response.data);
    return response.data;
  },

  // 添加单个链接
  addAnimeLink: async (subjectId, subjectName, linkName, linkUrl) => {
    console.log('kvApi.addAnimeLink called', { subjectId, subjectName, linkName, linkUrl });
    
    const existing = await kvApi.getAnimeLinks(subjectId);
    console.log('Existing links:', existing);
    
    const newLinks = [...(existing.links || []), { name: linkName, url: linkUrl }];
    console.log('New links array:', newLinks);
    
    await kvApi.saveAnimeLinks(subjectId, subjectName, newLinks);
    console.log('Links saved successfully');
  },

  // 删除单个链接
  deleteAnimeLink: async (subjectId, subjectName, linkIndex) => {
    const existing = await kvApi.getAnimeLinks(subjectId);
    const newLinks = existing.links.filter((_, index) => index !== linkIndex);
    await kvApi.saveAnimeLinks(subjectId, subjectName, newLinks);
  }
};
