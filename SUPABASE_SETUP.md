# Supabase 设置指南

## 第一步：在 Supabase 中创建数据库表

1. 登录你的 Supabase 项目：https://app.supabase.com
2. 进入 **SQL Editor**（左侧菜单）
3. 点击 **New Query**
4. 复制 `supabase/schema.sql` 文件中的全部内容
5. 粘贴到 SQL Editor 中
6. 点击 **Run** 执行 SQL 脚本

这将创建：
- `thoughts` 表（存储想法和鼓励语）
- 必要的索引
- Row Level Security (RLS) 策略

## 第二步：验证表已创建

1. 进入 **Table Editor**（左侧菜单）
2. 你应该能看到 `thoughts` 表
3. 表结构应该包含：
   - `id` (UUID, Primary Key)
   - `text` (TEXT) - 用户的想法
   - `encouragement` (TEXT) - 生成的鼓励语
   - `created_at` (TIMESTAMP) - 创建时间
   - `updated_at` (TIMESTAMP) - 更新时间

## 第三步：确认环境变量

确保你的 `.env.local` 文件包含：

```env
NEXT_PUBLIC_SUPABASE_URL=你的项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
KIMI_API_KEY=你的KIMI API密钥（可选，用于生成鼓励语）
```

### 获取 KIMI API Key

1. 访问 Moonshot AI 平台：https://platform.moonshot.cn/
2. 注册/登录账户
3. 在控制台中创建 API Key
4. 将 API Key 添加到 `.env.local` 文件中

## 完成！

现在你的应用已经连接到 Supabase，可以：
- ✅ 保存想法和鼓励语到数据库
- ✅ 从数据库加载历史想法
- ✅ 数据持久化存储

重启开发服务器后即可使用！

```bash
npm run dev
```


