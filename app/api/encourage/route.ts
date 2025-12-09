import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

type ThoughtRow = {
  id: string;
  text: string;
  encouragement: string;
  created_at?: string;
};

export async function POST(request: Request) {
  try {
    const { idea } = (await request.json()) as { idea?: string };

    if (!idea || !idea.trim()) {
      return NextResponse.json(
        { message: "请提供有效的想法内容。" },
        { status: 400 }
      );
    }

    // 拆分多行输入，每行生成一句鼓励
    const lines = idea
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      return NextResponse.json(
        { message: "请提供有效的想法内容。" },
        { status: 400 }
      );
    }

    const apiKey = process.env.KIMI_API_KEY;
    let encouragements: string[] = [];
    let debugInfo: string[] = [];

    console.log("=== KIMI API 调用开始 ===");
    console.log("KIMI_API_KEY 是否存在:", !!apiKey);
    console.log("KIMI_API_KEY 前10个字符:", apiKey ? `${apiKey.substring(0, 10)}...` : "未设置");
    console.log("输入行数:", lines.length);
    console.log("输入内容:", lines);

    if (!apiKey) {
      const msg = "未找到 KIMI_API_KEY，使用兜底鼓励语";
      console.warn(msg);
      debugInfo.push(msg);
      // 无 API Key：使用兜底鼓励语
      encouragements = lines.map(
        () => "你已经迈出了重要一步，保持节奏，未来会感谢现在的你！"
      );
    } else {
      try {
        // 为每一行单独生成鼓励语，确保一一对应
        const systemPrompt =
          "你是一个温暖、积极、简洁的鼓励者。请根据用户的想法，生成一句不超过40字的简体中文鼓励语。要求：真诚、具体、有针对性。";
        
        // 为每一行分别调用 API，确保每行都有对应的鼓励语
        const promises = lines.map(async (line, index) => {
          try {
            const userPrompt = `用户的想法是：「${line}」\n请为这个想法生成一句鼓励语。`;
            
            console.log(`\n--- 第 ${index + 1} 行 API 调用开始 ---`);
            console.log(`请求内容: ${userPrompt}`);
            
            const requestBody = {
              model: "kimi-k2-0905-preview",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
              ],
              max_tokens: 100,
              temperature: 0.8,
            };
            
            console.log("请求体:", JSON.stringify(requestBody, null, 2));
            
            const completion = await fetch("https://api.moonshot.cn/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
              },
              body: JSON.stringify(requestBody),
            });

            console.log(`响应状态: ${completion.status} ${completion.statusText}`);

            if (!completion.ok) {
              const errorText = await completion.text();
              const errorMsg = `KIMI API 错误 (第 ${index + 1} 行): ${completion.status} ${completion.statusText} - ${errorText}`;
              console.error(errorMsg);
              debugInfo.push(errorMsg);
              return "网络有点忙，但你依然很棒，别停下脚步！";
            }

            const responseText = await completion.text();
            console.log(`响应内容: ${responseText}`);
            
            const data = JSON.parse(responseText) as {
              choices?: { message?: { content?: string } }[];
              error?: { message?: string; type?: string };
            };

            // 检查是否有错误
            if (data.error) {
              const errorMsg = `KIMI API 返回错误 (第 ${index + 1} 行): ${JSON.stringify(data.error)}`;
              console.error(errorMsg);
              debugInfo.push(errorMsg);
              return "保持专注，你已经在路上！";
            }

            const encouragement = data.choices?.[0]?.message?.content?.trim() || 
              "保持专注，你已经在路上！";
            
            console.log(`✅ 成功生成鼓励语 (第 ${index + 1} 行): ${encouragement}`);
            return encouragement;
          } catch (error) {
            const errorMsg = `为第 ${index + 1} 行生成鼓励语失败: ${error instanceof Error ? error.message : String(error)}`;
            console.error(errorMsg);
            console.error("完整错误:", error);
            debugInfo.push(errorMsg);
            return "小小延迟挡不住你的脚步，继续加油！";
          }
        });

        // 等待所有请求完成
        encouragements = await Promise.all(promises);
        console.log("\n=== 所有 API 调用完成 ===");
        console.log("生成的鼓励语:", encouragements);
        
        // 确保每行都有鼓励语
        if (encouragements.length < lines.length) {
          const fallback = "保持专注，你已经在路上！";
          while (encouragements.length < lines.length) {
            encouragements.push(fallback);
          }
        }
      } catch (error) {
        const errorMsg = `生成鼓励语失败: ${error instanceof Error ? error.message : String(error)}`;
        console.error(errorMsg);
        console.error("完整错误:", error);
        debugInfo.push(errorMsg);
        encouragements = lines.map(
          () => "小小延迟挡不住你的脚步，继续加油！"
        );
      }
    }

    // 保存到 Supabase（多条）
    const rows = lines.map((text, idx) => ({
      text,
      encouragement: encouragements[idx] ?? "保持专注，你已经在路上！",
    }));

    const { data: inserted, error: dbError } = await supabaseServer
      .from("thoughts")
      .insert(rows)
      .select();

    if (dbError) {
      console.error("Supabase 插入错误:", dbError);
      // 即使数据库保存失败，也返回鼓励语
      return NextResponse.json({
        thoughts: rows.map((r) => ({
          id: crypto.randomUUID(),
          ...r,
        })),
        message: "鼓励语已生成，但保存失败",
      });
    }

    const thoughts = (inserted || []) as ThoughtRow[];

    return NextResponse.json({
      thoughts,
      debug: debugInfo.length > 0 ? debugInfo : undefined, // 只在有错误时返回调试信息
    });
  } catch (error) {
    console.error("API 错误:", error);
    return NextResponse.json(
      {
        thoughts: [],
        message: "Server error",
      },
      { status: 200 }
    );
  }
}



