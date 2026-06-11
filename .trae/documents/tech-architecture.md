## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React 18 + TypeScript"]
    B --> C["Vite 构建工具"]
    B --> D["Tailwind CSS 样式"]
    B --> E["Zustand 状态管理"]
    B --> F["Canvas API 分享卡片"]
    B --> G["虚拟列表 互动墙"]
    B --> H["localStorage 数据持久化"]
    I["Mock 数据层"] --> J["verses.json (≥30条)"]
    I --> K["badwords.json"]
    I --> L["comments.json (≥100条)"]
    B --> I
    M["Vitest 单元测试"] --> N["versePicker 算法测试"]
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3（README 说明选型原因）
- **状态管理**：Zustand（轻量、简单、TS 友好）
- **图标库**：Lucide React
- **测试框架**：Vitest
- **数据持久化**：localStorage（带 schema 版本号与迁移函数）
- **分享技术**：原生 Canvas API（1080×1080 PNG 导出）
- **虚拟滚动**：自定义实现（避免额外依赖）

## 3. 目录结构

```
byq-0611-99/
├── src/
│   ├── components/
│   │   ├── DailyVersePage/       # 主页面组件
│   │   │   ├── index.tsx
│   │   │   ├── VerseCard.tsx     # 偈语卡片
│   │   │   ├── VerseSkeleton.tsx # 骨架屏
│   │   │   ├── DateNavigator.tsx # 日期切换
│   │   │   ├── MeritButton.tsx   # 随喜按钮
│   │   │   ├── CopyingForm.tsx   # 抄经表单
│   │   │   └── CommentWall.tsx   # 互动墙（虚拟列表）
│   │   ├── MeritSidebar/         # 修行侧栏
│   │   │   ├── index.tsx
│   │   │   └── StatItem.tsx
│   │   ├── ShareCardGenerator/   # 分享卡片
│   │   │   ├── index.tsx
│   │   │   └── canvasRenderer.ts # Canvas 渲染
│   │   └── shared/
│   │       ├── Layout.tsx
│   │       └── Modal.tsx
│   ├── hooks/
│   │   ├── useVerse.ts           # 偈语数据获取
│   │   ├── useMerit.ts           # 随喜逻辑
│   │   ├── useCopying.ts         # 抄经逻辑
│   │   ├── useLocalStorage.ts    # localStorage 封装
│   │   └── useReducedMotion.ts   # 动画偏好检测
│   ├── utils/
│   │   ├── versePicker.ts        # 日偈选取算法
│   │   ├── badwordFilter.ts      # 敏感词过滤
│   │   ├── dateUtils.ts          # 日期工具
│   │   └── storageSchema.ts      # schema 迁移
│   ├── store/
│   │   └── useAppStore.ts        # Zustand 全局状态
│   ├── types/
│   │   └── index.ts              # TypeScript 类型定义
│   ├── pages/
│   │   └── Home.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── mock/
│   ├── verses.json               # ≥30 条偈语
│   ├── badwords.json             # 敏感词表
│   └── comments.json             # ≥100 条 mock 评论
├── docs/
│   └── api-contract.md           # REST API 契约
├── public/
├── tests/
│   └── versePicker.test.ts       # ≥4 组测试用例
├── nginx.conf                    # Docker nginx 配置
├── docker-compose.yml
├── Dockerfile
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## 4. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | Home | 每日一偈主页面 |

## 5. 核心数据模型

### 5.1 类型定义

```typescript
// 偈语
interface Verse {
  id: string;
  original: string;           // 原文
  translation: string;        // 白话释义
  source: string;             // 出处
  pinyin?: string;            // 拼音（可选）
}

// 抄经心得
interface Comment {
  id: string;
  verseId: string;
  date: string;               // YYYY-MM-DD
  content: string;
  createdAt: number;          // timestamp
  userAvatar: string;
  userName: string;
}

// 用户修行数据
interface UserPractice {
  schemaVersion: number;
  meritDays: string[];        // 已随喜日期列表
  copyingCount: number;       // 累计抄经次数
  meritHistory: Record<string, string>; // date -> verseId
  copyingHistory: Comment[];
}

// 应用状态
interface AppState {
  currentDate: string;        // 当前展示日期
  selectedVerse: Verse | null;
  isLoading: boolean;
  meritCount: number;         // 当前偈语随喜数
  comments: Comment[];
  writingMode: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
}
```

### 5.2 localStorage Schema

- **Key**: `daily_verse_practice_v1`
- **版本号**: `1`（初始版本）
- **迁移策略**：`utils/storageSchema.ts` 提供 `migrateSchema()` 函数，支持版本升级

### 5.3 日偈选取算法

```
versePicker(dateStr: string, verses: Verse[]): Verse
  1. 如果是闰年 2 月 29 日，映射为 2 月 28 日
  2. 计算 hash = simpleHash(dateStr)
  3. index = hash % verses.length
  4. 返回 verses[index]

simpleHash(str): number
  遍历字符，hash = hash * 31 + charCode
  保证同一天结果一致
```

## 6. 核心组件树

```
App
├── Layout
│   ├── MeritSidebar
│   │   └── StatItem × N
│   └── DailyVersePage
│       ├── VerseSkeleton (loading)
│       ├── VerseCard
│       │   ├── DateNavigator
│       │   ├── WritingModeToggle
│       │   └── MeritButton
│       ├── CopyingForm
│       ├── CommentWall (虚拟列表)
│       │   └── CommentItem × N
│       └── ShareButton
└── ShareCardGenerator (Modal)
    └── Canvas
```

## 7. 性能优化

- **虚拟列表**：互动墙超过 100 条评论时仅渲染可视区域
- **骨架屏**：800ms Mock 延迟时展示
- **CSS 动画**：尊重 `prefers-reduced-motion`，用户关闭动画时禁用
- **字体优化**：使用 `font-display: swap` 避免 FOIT
- **Memo 优化**：列表项使用 `React.memo`，计算结果使用 `useMemo`

## 8. 安全与边界

- **敏感词过滤**：提交前检查 `badwords.json`，命中则阻止并提示「宜摄念，勿造口业」
- **输入截断**：抄经心得超过 500 字自动截断并提示
- **防重复随喜**：localStorage 记录当日已随喜偈语 ID
- **XSS 防护**：用户输入展示时进行 HTML 转义
