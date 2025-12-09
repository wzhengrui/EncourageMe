import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

// 获取所有想法
export async function GET() {
  try {
    const { data, error } = await supabaseServer
      .from("thoughts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase 查询错误:", error);
      return NextResponse.json(
        { message: "获取数据失败", error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ thoughts: data || [] });
  } catch (error) {
    console.error("API 错误:", error);
    return NextResponse.json(
      { message: "服务器错误" },
      { status: 500 }
    );
  }
}

// 删除想法
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "缺少想法 ID" },
        { status: 400 }
      );
    }

    const { error } = await supabaseServer
      .from("thoughts")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Supabase 删除错误:", error);
      return NextResponse.json(
        { message: "删除失败", error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "删除成功" });
  } catch (error) {
    console.error("API 错误:", error);
    return NextResponse.json(
      { message: "服务器错误" },
      { status: 500 }
    );
  }
}

