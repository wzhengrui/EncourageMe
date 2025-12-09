import { NextResponse } from "next/server";

// 测试端点：检查 KIMI API 配置和连接
export async function GET() {
  const apiKey = process.env.KIMI_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json({
      success: false,
      message: "KIMI_API_KEY 未设置",
      apiKeyExists: false,
    });
  }

  // 尝试调用 KIMI API
  try {
    const response = await fetch("https://api.moonshot.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "kimi-k2-0905-preview",
        messages: [
          { role: "system", content: "你是一个测试助手。" },
          { role: "user", content: "请回复'测试成功'" },
        ],
        max_tokens: 50,
      }),
    });

    const responseText = await response.text();
    const data = JSON.parse(responseText);

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        message: "KIMI API 调用失败",
        status: response.status,
        statusText: response.statusText,
        error: data,
        apiKeyPrefix: apiKey.substring(0, 10) + "...",
      });
    }

    return NextResponse.json({
      success: true,
      message: "KIMI API 连接成功",
      response: data,
      apiKeyPrefix: apiKey.substring(0, 10) + "...",
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "KIMI API 调用异常",
      error: error instanceof Error ? error.message : String(error),
      apiKeyPrefix: apiKey.substring(0, 10) + "...",
    });
  }
}

