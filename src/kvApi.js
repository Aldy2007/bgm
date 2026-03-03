import axios from 'axios';
import { config } from './config';

const KV_API_BASE = config.kv.baseUrl;
const KV_PASSWORD = config.kv.password;
const ALL_LINKS_KEY = 'bgm_all_links';

export const kvApi = {
  // 获取所有番剧的观看链接
  getAllLinks: async () => {
    try {
      const response = await axios.get(
        `${KV_API_BASE}/${ALL_LINKS_KEY}`,
        { params: { password: KV_PASSWORD } }
      );
      return JSON.parse(response.data.data.value || '{}');
    } catch (error) {
      // 如果键不存在，返回空对象
      if (error.response?.status === 404) {
        return {};
      }
      throw error;
    }
  },

  // 保存所有番剧的观看链接
  saveAllLinks: async (allLinksData) => {
    const response = await axios.put(
      `${KV_API_BASE}/${ALL_LINKS_KEY}`,
      { value: JSON.stringify(allLinksData) },
      { params: { password: KV_PASSWORD } }
    );
    return response.data;
  },

  // 添加单个链接
  addAnimeLink: async (subjectId, subjectName, linkName, linkUrl) => {
    console.log('kvApi.addAnimeLink called', { subjectId, subjectName, linkName, linkUrl });
    
    const allLinks = await kvApi.getAllLinks();
    
    if (!allLinks[subjectId]) {
      allLinks[subjectId] = {
        subject_name: subjectName,
        links: []
      };
    }
    
    allLinks[subjectId].links.push({ name: linkName, url: linkUrl });
    allLinks[subjectId].updated_at = new Date().toISOString();
    
    await kvApi.saveAllLinks(allLinks);
    console.log('Link added successfully');
    
    return allLinks;
  },

  // 删除单个链接
  deleteAnimeLink: async (subjectId, subjectName, linkIndex) => {
    const allLinks = await kvApi.getAllLinks();
    
    if (allLinks[subjectId]) {
      allLinks[subjectId].links = allLinks[subjectId].links.filter((_, index) => index !== linkIndex);
      allLinks[subjectId].updated_at = new Date().toISOString();
      await kvApi.saveAllLinks(allLinks);
    }
    
    return allLinks;
  }
};
