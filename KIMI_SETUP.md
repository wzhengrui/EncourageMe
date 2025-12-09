# KIMI API 设置指南

## 什么是 KIMI？

KIMI 是 Moonshot AI 推出的大语言模型，我们使用 KIMI k2 模型来生成鼓励语。

## 获取 KIMI API Key

1. **访问 Moonshot AI 平台**
   - 网址：https://platform.moonshot.cn/
   - 注册或登录你的账户

2. **创建 API Key**
   - 登录后进入控制台
   - 找到「API Keys」或「密钥管理」页面
   - 点击「创建新密钥」或「Create API Key」
   - 复制生成的 API Key

3. **配置环境变量**
   - 打开项目根目录下的 `.env.local` 文件
   - 添加或更新以下内容：
   ```env
   KIMI_API_KEY=你的KIMI_API_KEY
   ```

## 使用的模型

- **模型名称**：`kimi-k2-0905`（KIMI k2 模型）
- **API 端点**：`https://api.moonshot.cn/v1/chat/completions`
- **功能**：为用户的每一行想法生成对应的鼓励语

## 常见问题排查

### 1. API 不工作
- 检查 `.env.local` 中 `KIMI_API_KEY` 是否正确配置
- 确认 API Key 是否有效（在 Moonshot AI 平台验证）
- 查看服务器控制台的错误日志

### 2. 模型名称错误
- 确保使用 `kimi-k2-0905` 而不是其他模型名称
- 如果模型名称不正确，API 会返回 400 错误

### 3. 网络连接问题
- 确保服务器可以访问 `https://api.moonshot.cn`
- 检查防火墙设置

## 注意事项

- KIMI API Key 需要妥善保管，不要提交到 Git 仓库
- `.env.local` 文件已被 `.gitignore` 忽略，不会被提交
- 如果未配置 `KIMI_API_KEY`，系统会使用默认的鼓励语

## 测试

配置完成后，重启开发服务器：

```bash
npm run dev
```

然后在应用中输入想法，点击「Encourage Me」按钮，系统会使用 KIMI API 生成鼓励语。

