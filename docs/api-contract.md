# REST API 契约文档

## 基础信息

- **基础路径**: `/api/v1`
- **认证方式**: Bearer Token (JWT)
- **内容类型**: `application/json`
- **字符编码**: UTF-8

## 认证说明

需要认证的接口必须在请求头中携带：

```
Authorization: Bearer <token>
```

Token 过期或无效时返回 `401 Unauthorized`。

## 错误响应格式

所有错误响应统一格式：

```json
{
  "code": 400,
  "message": "错误信息描述",
  "details": "详细错误说明（可选）",
  "timestamp": 1781144691000
}
```

### 通用状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权或 Token 无效 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

---

## 数据模型

### Verse (偈语)

```json
{
  "id": "verse-001",
  "original": "色不异空，空不异色，色即是空，空即是色",
  "translation": "物质现象与虚空没有差别，虚空与物质现象也没有差别；物质现象就是虚空，虚空就是物质现象。",
  "source": "《心经》",
  "pinyin": "sè bù yì kōng，kōng bù yì sè，sè jí shì kōng，kōng jí shì sè"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 偈语唯一标识 |
| original | string | 是 | 原文 |
| translation | string | 是 | 译文解释 |
| source | string | 是 | 出处 |
| pinyin | string | 否 | 拼音标注 |

### Comment (抄经评论)

```json
{
  "id": "comment-001",
  "verseId": "verse-001",
  "date": "2026-06-11",
  "content": "今日抄写《金刚经》，深感佛说一切法皆是虚妄...",
  "createdAt": 1781144691000,
  "userAvatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=buddha1",
  "userName": "善行者"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 评论唯一标识 |
| verseId | string | 是 | 关联偈语ID |
| date | string | 是 | 日期 (YYYY-MM-DD) |
| content | string | 是 | 评论内容 |
| createdAt | number | 是 | 创建时间戳（毫秒） |
| userAvatar | string | 是 | 用户头像URL |
| userName | string | 是 | 用户昵称 |

### UserPractice (用户修行统计)

```json
{
  "schemaVersion": 1,
  "meritDays": ["2026-06-01", "2026-06-02", "2026-06-03"],
  "copyingCount": 15,
  "meritHistory": {
    "2026-06-01": "verse-001",
    "2026-06-02": "verse-002"
  },
  "copyingHistory": [
    {
      "id": "comment-001",
      "verseId": "verse-001",
      "date": "2026-06-11",
      "content": "抄写心得...",
      "createdAt": 1781144691000,
      "userAvatar": "https://...",
      "userName": "善行者"
    }
  ]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| schemaVersion | number | 是 | 数据结构版本 |
| meritDays | string[] | 是 | 随喜日期列表 |
| copyingCount | number | 是 | 抄经总次数 |
| meritHistory | object | 是 | 随喜历史（日期 -> 偈语ID） |
| copyingHistory | Comment[] | 是 | 抄经历史列表 |

---

## 接口列表

### 1. 获取今日偈语

**GET** `/verses/today`

无需认证。

#### 请求参数

无

#### 响应格式

```json
{
  "code": 200,
  "data": {
    "id": "verse-001",
    "original": "色不异空，空不异色，色即是空，空即是色",
    "translation": "物质现象与虚空没有差别...",
    "source": "《心经》",
    "pinyin": "sè bù yì kōng，kōng bù yì sè...",
    "date": "2026-06-11",
    "meritCount": 128
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 成功返回今日偈语 |
| 500 | 服务器错误 |

#### 示例

```bash
curl https://api.example.com/api/v1/verses/today
```

---

### 2. 获取指定日期偈语

**GET** `/verses/{date}`

无需认证。

#### 请求参数

| 参数 | 位置 | 类型 | 必填 | 说明 |
|------|------|------|------|------|
| date | path | string | 是 | 日期，格式 YYYY-MM-DD |

#### 响应格式

```json
{
  "code": 200,
  "data": {
    "id": "verse-003",
    "original": "心无挂碍，无挂碍故，无有恐怖",
    "translation": "如果心中没有任何牵挂和障碍...",
    "source": "《心经》",
    "pinyin": "xīn wú guà ài，wú guà ài gù...",
    "date": "2026-06-09",
    "meritCount": 95
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 成功返回偈语 |
| 400 | 日期格式错误 |
| 404 | 该日期无偈语 |
| 500 | 服务器错误 |

#### 示例

```bash
curl https://api.example.com/api/v1/verses/2026-06-09
```

---

### 3. 随喜点赞

**POST** `/verses/{id}/merit`

需要认证。

#### 请求参数

| 参数 | 位置 | 类型 | 必填 | 说明 |
|------|------|------|------|------|
| id | path | string | 是 | 偈语ID |

#### 请求体

无（空对象）

#### 响应格式

```json
{
  "code": 200,
  "data": {
    "verseId": "verse-001",
    "meritCount": 129,
    "userHasMerited": true
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 随喜成功 |
| 400 | 偈语ID无效 |
| 401 | 未授权 |
| 404 | 偈语不存在 |
| 409 | 今日已随喜过 |
| 500 | 服务器错误 |

#### 示例

```bash
curl -X POST https://api.example.com/api/v1/verses/verse-001/merit \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### 4. 提交抄经心得

**POST** `/copying`

需要认证。

#### 请求参数

无

#### 请求体

```json
{
  "verseId": "verse-001",
  "content": "今日抄写《金刚经》第十品，深感佛说一切法皆是虚妄...",
  "writingMode": "vertical"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| verseId | string | 是 | 偈语ID |
| content | string | 是 | 抄经心得内容（10-500字） |
| writingMode | string | 否 | 书写模式：horizontal/vertical |

#### 响应格式

```json
{
  "code": 201,
  "data": {
    "id": "comment-101",
    "verseId": "verse-001",
    "date": "2026-06-11",
    "content": "今日抄写《金刚经》第十品，深感佛说一切法皆是虚妄...",
    "createdAt": 1781144691000,
    "userAvatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user123",
    "userName": "修行者"
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 201 | 提交成功 |
| 400 | 参数错误（内容过短/过长，包含敏感词） |
| 401 | 未授权 |
| 404 | 偈语不存在 |
| 500 | 服务器错误 |

#### 示例

```bash
curl -X POST https://api.example.com/api/v1/copying \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "verseId": "verse-001",
    "content": "今日抄写《金刚经》第十品，深感佛说一切法皆是虚妄...",
    "writingMode": "vertical"
  }'
```

---

### 5. 获取抄经评论列表

**GET** `/copying`

无需认证。

#### 请求参数

| 参数 | 位置 | 类型 | 必填 | 说明 |
|------|------|------|------|------|
| date | query | string | 否 | 日期筛选，格式 YYYY-MM-DD |
| page | query | number | 否 | 页码，默认 1 |
| size | query | number | 否 | 每页数量，默认 10，最大 50 |

#### 响应格式

```json
{
  "code": 200,
  "data": {
    "items": [
      {
        "id": "comment-001",
        "verseId": "verse-001",
        "date": "2026-06-11",
        "content": "今日抄写《金刚经》第十品...",
        "createdAt": 1781144691000,
        "userAvatar": "https://...",
        "userName": "善行者"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 10,
      "total": 128,
      "totalPages": 13
    }
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 成功返回列表 |
| 400 | 参数错误 |
| 500 | 服务器错误 |

#### 示例

```bash
# 获取指定日期的评论
curl "https://api.example.com/api/v1/copying?date=2026-06-11&page=1&size=20"

# 获取所有评论（分页）
curl "https://api.example.com/api/v1/copying?page=2&size=10"
```

---

### 6. 获取用户修行统计

**GET** `/user/practice`

需要认证。

#### 请求参数

无

#### 响应格式

```json
{
  "code": 200,
  "data": {
    "schemaVersion": 1,
    "meritDays": ["2026-06-01", "2026-06-02", "2026-06-03"],
    "copyingCount": 15,
    "meritHistory": {
      "2026-06-01": "verse-001",
      "2026-06-02": "verse-002"
    },
    "copyingHistory": [
      {
        "id": "comment-001",
        "verseId": "verse-001",
        "date": "2026-06-11",
        "content": "抄写心得...",
        "createdAt": 1781144691000,
        "userAvatar": "https://...",
        "userName": "善行者"
      }
    ],
    "streakDays": 5,
    "totalMeritCount": 45
  },
  "timestamp": 1781144691000
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 成功返回统计数据 |
| 401 | 未授权 |
| 500 | 服务器错误 |

#### 示例

```bash
curl https://api.example.com/api/v1/user/practice \
  -H "Authorization: Bearer <token>"
```
