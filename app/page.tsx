"use client";

import { useEffect, useState } from "react";

type Thought = {
  id: string;
  text: string;
  encouragement: string;
  created_at?: string;
};

export default function Home() {
  const [thought, setThought] = useState("");
  const [items, setItems] = useState<Thought[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalText, setModalText] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 从 Supabase 加载数据
  useEffect(() => {
    const loadThoughts = async () => {
      try {
        const res = await fetch("/api/thoughts");
        if (res.ok) {
          const data = (await res.json()) as { thoughts: Thought[] };
          setItems(data.thoughts || []);
        }
      } catch (error) {
        console.error("加载数据失败:", error);
      } finally {
        setLoadingInitial(false);
      }
    };

    loadThoughts();
  }, []);

  const handleSubmit = async () => {
    if (!thought.trim()) return;
    const lines = thought
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setLoading(true);

    try {
      const res = await fetch("/api/encourage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: thought.trim() }),
      });

      if (!res.ok) {
        throw new Error("请求失败");
      }

      const data = (await res.json()) as {
        thoughts?: Thought[];
      };

      const newThoughts =
        data.thoughts?.map((t, idx) => ({
          id: t.id || crypto.randomUUID(),
          text: t.text || lines[idx] || thought.trim(),
          encouragement: t.encouragement || "保持专注，你已经在路上！",
          created_at: t.created_at,
        })) || [];

      setItems((prev) => [...newThoughts, ...prev]);
      setModalText(newThoughts[0]?.encouragement || "保持专注，你已经在路上！");
      setShowModal(true);
      setThought("");
    } catch (error) {
      console.error("提交失败:", error);
      const fallback = lines.map((line) => ({
        id: crypto.randomUUID(),
        text: line,
        encouragement: "网络有点忙，但你依然很棒，别停下脚步！",
      }));
      setItems((prev) => [...fallback, ...prev]);
      setModalText(fallback[0]?.encouragement || "网络有点忙，但你依然很棒，别停下脚步！");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  // 删除想法
  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这条想法吗？")) return;
    
    setDeletingId(id);
    try {
      const res = await fetch(`/api/thoughts?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("删除失败");
      }

      // 从列表中移除
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("删除失败:", error);
      alert("删除失败，请稍后重试");
    } finally {
      setDeletingId(null);
    }
  };

  // 按下 Enter 提交
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [thought]);

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-16 sm:px-10 lg:px-16">
        {/* Hero + 输入区域 */}
        <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              EncourageMe
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              记录今日想法，获得即时鼓励
            </h1>
            <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-300">
              输入你的灵感、感受或计划，点击「Encourage Me」生成一段专属鼓励，
              并自动保存到想法列表中。
            </p>

            <div className="space-y-3">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                今日想法
              </label>
              <div className="rounded-2xl border border-zinc-200/80 bg-white/80 shadow-lg shadow-emerald-200/30 transition focus-within:border-emerald-400 focus-within:shadow-emerald-300/40 dark:border-zinc-800 dark:bg-zinc-900/70">
                <textarea
                  className="w-full resize-none rounded-2xl bg-transparent px-4 py-4 text-base outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  rows={3}
                  value={thought}
                  onChange={(e) => setThought(e.target.value)}
                  placeholder="写下今天的想法、目标或心情..."
                />
                <div className="flex items-center justify-between px-4 pb-4 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>快捷键：⌘/Ctrl + Enter 提交</span>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:-translate-y-0.5 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "生成中..." : "Encourage Me（鼓励我）"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 示例/视觉卡片 */}
          <div className="rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-xl shadow-emerald-200/30 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">今日状态</p>
                <p className="text-3xl font-semibold text-emerald-600 dark:text-emerald-400">
                  +12
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                连续记录 5 天
              </span>
            </div>
            <div className="mt-6 space-y-3">
              {[
                "完成今天的目标清单",
                "保持呼吸和专注",
                "给自己一个微笑 😊"
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <span>{item}</span>
                  <span className="text-emerald-500">★</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 想法列表 */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                今日想法列表
              </p>
              <h2 className="text-2xl font-bold leading-tight">你的输入与鼓励</h2>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              {items.length} 条
            </span>
          </div>

          {loadingInitial ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-10 text-center text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
              加载中...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-10 text-center text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
              还没有想法，写下你的第一条吧。
            </div>
          ) : (
            <div className="grid gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group space-y-3 rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="flex-1 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.text}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                        New
                      </span>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        aria-label="删除"
                        title="删除这条想法"
                      >
                        {deletingId === item.id ? (
                          <svg
                            className="h-4 w-4 animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-800 shadow-inner dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-100">
                    {item.encouragement}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Encouragement Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl dark:border-emerald-900/50 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                  EncourageMe
                </p>
                <h3 className="mt-1 text-xl font-bold">为你定制的鼓励</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="关闭"
              >
                ✕
              </button>
            </div>
            <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-100">
              {modalText}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:-translate-y-0.5 hover:bg-emerald-500"
              >
                收下鼓励
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
