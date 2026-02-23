# BGM 追番统计网站 🎬

一个基于 Bangumi (bgm.tv) API 的个人追番管理工具。

## ✨ 功能特性

- 📺 **查看追番列表** - 查看你正在追的所有番剧
- 🔍 **搜索添加** - 搜索并添加新番到追番列表
- 🔗 **观看链接管理** - 为每部番剧保存多个观看链接
- 🎨 **美观简洁** - 现代化渐变 UI 设计，基于 Ant Design
- 📱 **响应式布局** - 完美支持移动端

## 🚀 快速开始

**1. 安装依赖**
```bash
npm install
```

**2. 启动开发服务器**
```bash
npm run dev
```

**3. 访问应用**

打开浏览器访问: http://localhost:5173

## 📦 部署到 Vercel

1. 在 Vercel 导入 GitHub 仓库
2. Vercel 会自动检测 Vite 项目并配置构建设置
3. 点击部署即可

或使用 Vercel CLI：
```bash
npm install -g vercel
vercel
```

## 📁 项目结构

```
bgm/
├── src/
│   ├── App.jsx       # 主应用组件
│   ├── api.js        # BGM API 封装
│   ├── kvApi.js      # KV 数据库 API（链接管理）
│   └── main.jsx      # 入口文件
├── index.html
├── package.json
├── vite.config.js
├── vercel.json       # Vercel 配置
└── README.md
```

## 🛠️ 技术栈

- React 18 + Vite 5
- Ant Design (UI 框架)
- Axios (HTTP 客户端)

### API 服务
- BGM API: `https://api.bgm.tv`
- 后端 API: `https://api.vercel.aldyh.top`
- KV 储存: `https://api.vercel.aldyh.top/kv`

## 📝 配置说明

所有定制化配置都集中在 `src/config.js`：

```javascript
export const config = {
  // 后端 API 配置
  api: {
    baseUrl: 'https://api.vercel.aldyh.top'
  },

  // KV 数据库配置
  kv: {
    baseUrl: 'https://api.vercel.aldyh.top/kv',
    password: 'Aldy2007'
  }
};
```

如需部署到自己的服务器，只需修改 `config.js` 中的 URL 和密码即可。

## 🎯 使用说明

1. **正在追番页面**
   - 查看你的追番列表
   - 查看番剧封面、名称、评分、日期
   - 点击"观看链接"管理每部番的观看链接

2. **搜索页面**
   - 搜索番剧（仅支持动画类型）
   - 显示搜索结果的评分、日期
   - 点击"添加到追番"将番剧加入列表

3. **观看链接管理**
   - 为每部番剧添加多个观看链接
   - 支持自定义链接名称（如"bilibili"、"爱奇艺"等）
   - 删除不需要的链接
   - 点击链接在新标签页打开

## 📄 License

MIT

## 👤 Author

Aldy2007

│   │   ├── config/       # 配置文件
│   │   ├── routes/       # 路由定义
│   │   ├── services/     # 业务逻辑
│   │   └── index.js      # 入口文件
│   └── .env             # 环境变量
│
├── frontend/         # React 前端
│   ├── src/
│   │   ├── App.jsx       # 主组件
│   │   ├── api.js        # API 调用
│   │   └── *.css         # 样式文件
│   └── vite.config.js   # Vite 配置
│
├── start.sh          # 快速启动脚本
└── PROJECT_README.md # 详细文档
```

## 🛠️ 技术栈

**后端**
- Node.js + Express
- Axios
- BGM API v0

**前端**
- React 18
- Vite
- 纯 CSS3

## 📖 使用说明

### 查看追番
1. 进入应用后默认显示"正在追番"标签
2. 可以看到所有正在追的番剧信息

### 添加新番
1. 点击"搜索添加"标签
2. 输入番剧名称（支持中文/日文）
3. 点击搜索结果中的"添加到追番列表"按钮

## 🔧 配置说明

后端配置文件位于 `backend/.env`：

```env
PORT=3000
BGM_API_BASE_URL=https://api.bgm.tv
BGM_ACCESS_TOKEN=your_token_here
```

Token 已配置完成，可直接使用。

## 🌐 API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/anime/search` | GET | 搜索动画 |
| `/api/anime/watching/:username` | GET | 获取追番列表 |
| `/api/anime/watching` | POST | 添加到追番 |
| `/api/anime/detail/:subjectId` | GET | 获取详情 |

## 🎯 集成到现有项目

由于后端采用模块化设计，可以轻松集成到你的现有项目：

1. 复制 `backend/src` 目录到你的项目
2. 引入路由模块：
```javascript
import animeCollectionRoutes from './routes/anime/collection.js';
app.use('/api/anime', animeCollectionRoutes);
```

详细说明请查看 [PROJECT_README.md](PROJECT_README.md)

## 📸 界面预览

- 渐变紫色主题
- 卡片式布局
- 悬停动画效果
- 响应式设计

## ⚠️ 注意事项

1. BGM API 有请求限制，请合理使用
2. 不要将 `.env` 文件提交到版本控制
3. 生产环境需要配置用户认证

## 📝 待优化功能

- [ ] 用户登录系统
- [ ] 更新观看进度
- [ ] 评分功能
- [ ] 多状态支持（完成、搁置等）
- [ ] 数据统计图表
- [ ] 本地缓存

## 📄 License

MIT

## 👤 作者

Aldy2007

---

更多详细文档请查看 [PROJECT_README.md](PROJECT_README.md)