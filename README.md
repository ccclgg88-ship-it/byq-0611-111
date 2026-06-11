# 每日一偈 - 佛法开示页面

面向佛教信众的「每日一偈」开示页面，每日呈现一条精选偈语，支持随喜点赞、抄经打卡与分享卡片生成。

## 技术栈

- **React 18 + TypeScript + Vite** - 现代化前端开发框架，提供优秀的开发体验和构建性能
- **Tailwind CSS 3** - 原子化 CSS 框架
  - 选型原因：
    - 原子化 CSS：通过类名组合快速构建 UI，减少样式文件体积
    - 开发效率高：无需在 HTML 和 CSS 文件间来回切换，直接在组件中编写样式
    - 主题定制方便：通过配置文件轻松自定义颜色、字体、间距等设计系统
    - 性能优秀：生产构建时自动 Purge 未使用的样式，最终 CSS 体积极小
- **Zustand** - 轻量级状态管理，极简 API，优秀的 TypeScript 支持
- **Lucide React** - 精美的开源图标库，支持按需导入
- **Vitest** - 基于 Vite 的单元测试框架，速度快，配置简单
- **Docker + Nginx** - 容器化部署，确保生产环境一致性

## 核心功能

### 1. 每日偈语展示
根据日期从 Mock 数据中选取对应的偈语，支持昨日、今日、明日的日期切换浏览，保证同一天所有用户看到相同的偈语内容。

### 2. 随喜互动
用户可为当日偈语点击随喜赞叹，系统自动防止重复点赞，计数实时更新，并通过 localStorage 持久化用户的随喜记录。

### 3. 抄经打卡
用户可输入抄经心得进行打卡，系统提供：
- 字数校验：内容长度需在 20-500 字之间
- 敏感词过滤：基于 `badwords.json` 的自动检测与替换

### 4. 互动墙
展示所有用户的抄经打卡内容，采用虚拟列表技术优化渲染性能，支持 100+ 条评论流畅滚动不卡顿。

### 5. 分享卡片
使用 Canvas 生成 1080×1080 像素的精美分享图片（PNG 格式），包含偈语文案、日期等元素。如 Canvas 渲染失败，自动降级为文字链接分享。

### 6. 修行侧栏
侧边栏展示用户的修行统计数据，包括累计随喜天数、抄经打卡次数，激励用户持续修行。

## 核心算法

### 日偈选取算法

```typescript
hash(dateString) % verses.length
```

通过对日期字符串进行哈希运算，再对偈语总数取模，确保同一天全局范围内所有用户看到的偈语一致。

### 闰年2月29日映射规则

当日期为闰年的 2 月 29 日时，系统自动将其映射为同年的 2 月 28 日，确保在非闰年时也能匹配到相同的偈语，保持每年同一天的选择一致性。

### 敏感词过滤

基于 `mock/badwords.json` 词库进行字符串匹配，支持：
- 检测是否包含敏感词
- 自动将敏感词替换为等长度的 `*` 字符
- 返回检测到的敏感词列表

## 目录结构

```
byq-0611-99/
├── src/                          # 源代码目录
│   ├── assets/                   # 静态资源
│   ├── components/               # 组件目录
│   │   ├── DailyVersePage/       # 每日偈语页面组件
│   │   │   ├── CommentItem.tsx   # 评论项组件
│   │   │   ├── CommentWall.tsx   # 互动墙组件
│   │   │   ├── CopyingForm.tsx   # 抄经表单组件
│   │   │   ├── DateNavigator.tsx # 日期导航组件
│   │   │   ├── MeritButton.tsx   # 随喜按钮组件
│   │   │   ├── VerseCard.tsx     # 偈语卡片组件
│   │   │   ├── VerseSkeleton.tsx # 骨架屏组件
│   │   │   └── index.tsx         # 页面入口
│   │   ├── MeritSidebar/         # 修行侧栏组件
│   │   │   ├── StatItem.tsx      # 统计项组件
│   │   │   └── index.tsx         # 侧栏入口
│   │   ├── ShareCardGenerator/   # 分享卡片生成组件
│   │   │   ├── canvasRenderer.ts # Canvas 渲染逻辑
│   │   │   └── index.tsx         # 组件入口
│   │   ├── shared/               # 共享组件
│   │   │   ├── Layout.tsx        # 布局组件
│   │   │   └── Modal.tsx         # 模态框组件
│   │   └── Empty.tsx             # 空状态组件
│   ├── hooks/                    # 自定义 Hooks
│   │   ├── useLocalStorage.ts    # localStorage Hook
│   │   ├── useReducedMotion.ts   # 动效偏好 Hook
│   │   ├── useTheme.ts           # 主题 Hook
│   │   └── useVerse.ts           # 偈语数据 Hook
│   ├── lib/                      # 工具库
│   │   └── utils.ts              # 通用工具函数
│   ├── pages/                    # 页面组件
│   │   └── Home.tsx              # 首页
│   ├── store/                    # 状态管理
│   │   └── useAppStore.ts        # 应用状态 Store
│   ├── types/                    # 类型定义
│   │   └── index.ts              # 类型入口
│   ├── utils/                    # 工具函数
│   │   ├── badwordFilter.ts      # 敏感词过滤
│   │   ├── dateUtils.ts          # 日期工具
│   │   ├── storageSchema.ts      # 存储 Schema
│   │   └── versePicker.ts        # 偈语选取算法
│   ├── App.tsx                   # 应用根组件
│   ├── main.tsx                  # 应用入口
│   ├── index.css                 # 全局样式
│   └── vite-env.d.ts             # Vite 类型声明
├── mock/                         # Mock 数据
│   ├── badwords.json             # 敏感词库
│   ├── comments.json             # 评论数据
│   └── verses.json               # 偈语数据
├── tests/                        # 测试文件
│   └── versePicker.test.ts       # 偈语选取算法测试
├── public/                       # 公共资源
│   └── favicon.svg               # 网站图标
├── Dockerfile                    # Docker 镜像配置
├── nginx.conf                    # Nginx 配置
├── docker-compose.yml            # Docker Compose 配置
├── package.json                  # 项目依赖
├── tsconfig.json                 # TypeScript 配置
├── vite.config.ts                # Vite 配置
├── tailwind.config.js            # Tailwind CSS 配置
├── eslint.config.js              # ESLint 配置
└── README.md                     # 项目文档
```

## 组件树说明

```
App
├── Layout
│   ├── MeritSidebar
│   │   └── StatItem
│   └── DailyVersePage
│       ├── VerseSkeleton
│       ├── VerseCard
│       ├── DateNavigator
│       ├── MeritButton
│       ├── CopyingForm
│       └── CommentWall
│           └── CommentItem
└── ShareCardGenerator
```

## 开发指南

### 环境要求

- Node.js ≥ 18
- npm ≥ 9

### 安装依赖

```bash
npm install
```

### 开发模式

启动本地开发服务器，支持热更新：

```bash
npm run dev
```

### 构建生产版本

执行类型检查并构建生产环境代码：

```bash
npm run build
```

### 运行单元测试

运行 Vitest 单元测试：

```bash
npm run test
```

监听模式运行测试：

```bash
npm run test:watch
```

### 类型检查

仅执行 TypeScript 类型检查，不生成产物：

```bash
npm run check
```

### 代码检查

执行 ESLint 代码质量检查：

```bash
npm run lint
```

### 预览生产构建

本地预览生产构建结果：

```bash
npm run preview
```

## Docker 部署

使用 Docker Compose 一键部署：

```bash
docker compose up -d
```

部署成功后，访问：

```
http://localhost:8080
```

如需重新构建镜像：

```bash
docker compose up -d --build
```

停止服务：

```bash
docker compose down
```

## localStorage Schema

### Key

```
daily_verse_practice_v1
```

### Version

当前 Schema 版本：`1`

### 数据结构

```typescript
interface UserPractice {
  schemaVersion: number;           // Schema 版本号
  meritDays: string[];             // 随喜日期列表 (YYYY-MM-DD)
  copyingCount: number;            // 抄经打卡次数
  meritHistory: Record<string, string>;  // 随喜历史 { date: verseId }
  copyingHistory: Comment[];       // 抄经打卡历史记录
}
```

### 迁移函数

存储 Schema 迁移逻辑位于：`src/utils/storageSchema.ts`

- 自动检测旧版本数据并进行迁移
- 损坏数据自动恢复为默认值
- 向前兼容，确保数据不丢失

## 无障碍与性能

### 无障碍支持

- **对比度**：主文案区文字与背景对比度满足 WCAG AA 标准（≥ 4.5:1）
- **动效偏好**：支持 `prefers-reduced-motion` 媒体查询，自动为有需要的用户关闭动画效果
- **语义化 HTML**：使用合适的 HTML 标签，确保屏幕阅读器可正确解读
- **键盘导航**：所有交互元素支持键盘操作

### 性能优化

- **虚拟滚动**：互动墙采用虚拟列表技术，仅渲染可视区域内的评论，支持 100+ 条数据流畅滚动
- **骨架屏**：数据加载期间显示骨架屏，提升用户感知体验
- **代码分割**：Vite 自动进行代码分割，按需加载
- **资源缓存**：Nginx 配置静态资源长期缓存策略
- **Gzip 压缩**：Nginx 开启 Gzip 压缩，减少传输体积
- **Tailwind Purge**：生产构建自动移除未使用的 CSS 类

## 许可证

MIT License
