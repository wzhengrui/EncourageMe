-- EncourageMe 数据库表结构
-- 在 Supabase Dashboard 的 SQL Editor 中执行此脚本

-- 创建 thoughts 表（存储用户的想法和鼓励语）
CREATE TABLE IF NOT EXISTS thoughts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  text TEXT NOT NULL,
  encouragement TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_thoughts_created_at ON thoughts(created_at DESC);

-- 启用 Row Level Security (RLS)
ALTER TABLE thoughts ENABLE ROW LEVEL SECURITY;

-- 创建策略：允许所有人读取和插入（根据你的需求可以调整）
CREATE POLICY "允许所有人读取想法" ON thoughts
  FOR SELECT
  USING (true);

CREATE POLICY "允许所有人插入想法" ON thoughts
  FOR INSERT
  WITH CHECK (true);

-- 允许删除功能
CREATE POLICY "允许所有人删除想法" ON thoughts
  FOR DELETE
  USING (true);

