import React, { useState, useEffect } from 'react';
import { 
  Layout, Tabs, Card, Input, Button, Space, Typography, Row, Col, 
  Empty, Spin, message, Tag, Modal, List
} from 'antd';
import { 
  PlayCircleOutlined, SearchOutlined, ReloadOutlined, 
  PlusOutlined, StarFilled, CalendarOutlined, LinkOutlined,
  DeleteOutlined, PlaySquareOutlined
} from '@ant-design/icons';
import { api } from './api';
import { kvApi } from './kvApi';
import './App.css';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

function App() {
  const [activeTab, setActiveTab] = useState('watching');
  const [watchingList, setWatchingList] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [allLinks, setAllLinks] = useState({});

  useEffect(() => {
    loadWatchingList();
    loadAllLinks();
  }, []);

  const loadWatchingList = async () => {
    setLoading(true);
    try {
      const data = await api.getWatchingAnime();
      setWatchingList(data.data || []);
    } catch (error) {
      console.error('Failed to load watching list:', error);
      message.error('获取追番列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadAllLinks = async () => {
    try {
      const links = await kvApi.getAllLinks();
      setAllLinks(links);
    } catch (error) {
      console.error('Failed to load links:', error);
      // 不显示错误消息，静默失败
    }
  };

  const handleSearch = async (value) => {
    if (!value.trim()) return;

    setLoading(true);
    try {
      const data = await api.searchAnime(value);
      // 将 rating.score 映射到 score 字段以便显示
      const results = (data.data || []).map(item => ({
        ...item,
        score: item.rating?.score || null
      }));
      setSearchResults(results);
      if (results.length === 0) {
        message.info('未找到相关番剧');
      }
    } catch (error) {
      console.error('Search failed:', error);
      message.error('搜索失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToWatching = async (subjectId) => {
    try {
      await api.addToWatching(subjectId);
      message.success('添加成功！');
      await loadWatchingList();
    } catch (error) {
      console.error('Failed to add:', error);
      message.error('添加失败，请稍后再试');
    }
  };

  const tabItems = [
    {
      key: 'watching',
      label: (
        <span>
          <PlayCircleOutlined /> 正在追番
        </span>
      ),
      children: (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title level={3} style={{ margin: 0 }}>我的追番列表</Title>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={loadWatchingList}
              loading={loading}
            >
              刷新
            </Button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <Spin size="large" tip="加载中..." />
            </div>
          ) : watchingList.length === 0 ? (
            <Empty
              description="还没有正在追的番剧"
              style={{ padding: '60px 0' }}
            >
              <Button type="primary" onClick={() => setActiveTab('search')}>
                去添加番剧
              </Button>
            </Empty>
          ) : (
            <Row gutter={[16, 16]}>
              {watchingList.map((item) => (
                <Col xs={24} sm={12} md={8} lg={6} key={item.subject_id}>
                  <AnimeCard 
                    anime={item} 
                    links={allLinks[item.subject_id]?.links || []}
                    onLinksUpdate={loadAllLinks}
                  />
                </Col>
              ))}
            </Row>
          )}
        </Space>
      ),
    },
    {
      key: 'search',
      label: (
        <span>
          <SearchOutlined /> 搜索添加
        </span>
      ),
      children: (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Search
            placeholder="搜索番剧名称（支持中文/日文）"
            enterButton="搜索"
            size="large"
            loading={loading}
            onSearch={handleSearch}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />

          {searchResults.length > 0 && (
            <Row gutter={[16, 16]}>
              {searchResults.map((anime) => (
                <Col xs={24} sm={12} md={8} lg={6} key={anime.id}>
                  <SearchResultCard
                    anime={anime}
                    onAdd={handleAddToWatching}
                  />
                </Col>
              ))}
            </Row>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px 50px',
        height: 'auto'
      }}>
        <Title level={1} style={{ color: 'white', margin: '10px 0', textAlign: 'center' }}>
          🎬 追番统计
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.9)', display: 'block', textAlign: 'center' }}>
          基于 Bangumi 的个人追番管理工具
        </Text>
      </Header>

      <Content style={{ padding: '24px 50px', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
      </Content>
    </Layout>
  );
}

function AnimeCard({ anime, links = [], onLinksUpdate }) {
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [linkLoading, setLinkLoading] = useState(false);
  const subject = anime.subject;

  const showLinkModal = () => {
    setIsLinkModalOpen(true);
  };

  const handleAddLink = async () => {
    if (!newLinkName.trim() || !newLinkUrl.trim()) {
      message.warning('请填写链接名称和地址');
      return;
    }

    setLinkLoading(true);
    try {
      console.log('Adding link...', {
        subjectId: anime.subject_id,
        name: newLinkName,
        url: newLinkUrl
      });
      
      await kvApi.addAnimeLink(
        anime.subject_id,
        subject.name_cn || subject.name,
        newLinkName,
        newLinkUrl
      );
      
      console.log('Link added successfully');
      message.success('添加成功');
      setNewLinkName('');
      setNewLinkUrl('');
      await onLinksUpdate();
    } catch (error) {
      console.error('Failed to add link:', error);
      console.error('Error details:', error.response?.data || error.message);
      message.error(`添加失败: ${error.response?.data?.error || error.message}`);
    } finally {
      setLinkLoading(false);
    }
  };

  const handleDeleteLink = async (index) => {
    try {
      await kvApi.deleteAnimeLink(
        anime.subject_id,
        subject.name_cn || subject.name,
        index
      );
      message.success('删除成功');
      await onLinksUpdate();
    } catch (error) {
      console.error('Failed to delete link:', error);
      message.error('删除失败');
    }
  };

  const handleOpenLink = (url) => {
    window.open(url, '_blank');
  };
  
  return (
    <>
      <Card
        hoverable
        cover={
          subject.images?.large ? (
            <img 
              alt={subject.name} 
              src={subject.images.large}
              style={{ height: 280, objectFit: 'cover' }}
            />
          ) : (
            <div style={{ 
              height: 280, 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}>
              无图片
            </div>
          )
        }
        actions={[
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={showLinkModal}
            key="links"
          >
            观看链接
          </Button>
        ]}
        style={{ height: '100%' }}
      >
        <Card.Meta
          title={
            <div>
              <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 4, fontWeight: 600 }}>
                {subject.name}
              </Paragraph>
              {subject.name_cn && (
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {subject.name_cn}
                </Text>
              )}
            </div>
          }
          description={
            <div>
              <StarFilled style={{ color: '#faad14', marginRight: 4 }} />
              <Text strong>{subject.score || 'N/A'}</Text>
              <Text type="secondary" style={{ marginLeft: 12 }}>
                <CalendarOutlined style={{ marginRight: 4 }} />
                {subject.date || '未知'}
              </Text>
            </div>
          }
        />
      </Card>

      <Modal
        title={
          <Space>
            <LinkOutlined />
            <span>观看链接管理</span>
          </Space>
        }
        open={isLinkModalOpen}
        onCancel={() => setIsLinkModalOpen(false)}
        footer={null}
        width={600}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong style={{ fontSize: 16 }}>
              {subject.name_cn || subject.name}
            </Text>
          </div>

          {/* 现有链接列表 */}
          {linkLoading ? (
            <Spin />
          ) : links.length > 0 ? (
            <List
              size="small"
              bordered
              dataSource={links}
              renderItem={(link, index) => (
                <List.Item
                  actions={[
                    <Button
                      type="link"
                      icon={<PlaySquareOutlined />}
                      onClick={() => handleOpenLink(link.url)}
                      key="play"
                    >
                      观看
                    </Button>,
                    <Button
                      type="link"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteLink(index)}
                      key="delete"
                    >
                      删除
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    title={<Text strong>{link.name}</Text>}
                    description={
                      <Text type="secondary" ellipsis style={{ maxWidth: 300 }}>
                        {link.url}
                      </Text>
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无观看链接" />
          )}

          {/* 添加新链接 */}
          <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: 8 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text strong>添加新链接</Text>
              <Input
                placeholder="链接名称（如：B站、优酷）"
                value={newLinkName}
                onChange={(e) => setNewLinkName(e.target.value)}
                prefix={<LinkOutlined />}
              />
              <Input
                placeholder="链接地址"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAddLink}
                loading={linkLoading}
                block
              >
                添加链接
              </Button>
            </Space>
          </div>
        </Space>
      </Modal>
    </>
  );
}

function SearchResultCard({ anime, onAdd }) {
  return (
    <Card
      hoverable
      cover={
        anime.image ? (
          <img 
            alt={anime.name} 
            src={anime.image}
            style={{ height: 280, objectFit: 'cover' }}
          />
        ) : (
          <div style={{ 
            height: 280, 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            无图片
          </div>
        )
      }
      actions={[
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={() => onAdd(anime.id)}
          key="add"
        >
          添加到追番
        </Button>
      ]}
      style={{ height: '100%' }}
    >
      <Card.Meta
        title={
          <div>
            <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 4, fontWeight: 600 }}>
              {anime.name}
            </Paragraph>
            {anime.name_cn && (
              <Text type="secondary" style={{ fontSize: 13 }}>
                {anime.name_cn}
              </Text>
            )}
          </div>
        }
        description={
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div>
              <StarFilled style={{ color: '#faad14', marginRight: 4 }} />
              <Text strong>{anime.score || 'N/A'}</Text>
              <Text type="secondary" style={{ marginLeft: 12 }}>
                <CalendarOutlined style={{ marginRight: 4 }} />
                {anime.date || '未知'}
              </Text>
            </div>
            {anime.summary && (
              <Paragraph 
                ellipsis={{ rows: 3 }} 
                type="secondary"
                style={{ fontSize: 12, marginTop: 8 }}
              >
                {anime.summary}
              </Paragraph>
            )}
          </Space>
        }
      />
    </Card>
  );
}

export default App;
