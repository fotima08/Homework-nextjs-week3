"use client";

import { useEffect, useState } from "react";
import axios from "axios";

interface Category {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
  category_id: number | null;
  category_name: string | null;
}

const API_URL = "http://localhost:5000";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchData = async () => {
    try {
      const [tasksRes, catsRes] = await Promise.all([
        axios.get<Task[]>(`${API_URL}/tasks`),
        axios.get<Category[]>(`${API_URL}/categories`),
      ]);
      setTasks(tasksRes.data);
      setCategories(catsRes.data);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await axios.post(`${API_URL}/tasks`, {
        title: title.trim(),
        category_id: categoryId ? Number(categoryId) : null,
      });
      setTitle("");
      setCategoryId("");
      fetchData();
    } catch {}
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      await axios.put(`${API_URL}/tasks/${task.id}`, {
        is_completed: !task.is_completed,
      });
      fetchData();
    } catch {}
  };

  const handleDeleteTask = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      fetchData();
    } catch {}
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      filterCategory === "all" ||
      String(task.category_id) === filterCategory;

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "completed" && task.is_completed) ||
      (filterStatus === "active" && !task.is_completed);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const completedCount = tasks.filter((t) => t.is_completed).length;

  return (
    <main className="min-h-screen bg-[#f2f9f4] text-[#1f332c] py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#cde3d5]">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#1b4332]">
              Вазифаҳо
            </h1>
            <p className="text-sm text-[#4a6b5d] mt-1">
              Рӯйхати корҳои рӯзмарраи ман
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-[#e3f2fd] text-[#1b5e8a] font-medium">
              Ҳамагӣ: {tasks.length}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#ddf3e4] text-[#236345] font-medium">
              Иҷрошуда: {completedCount}
            </span>
          </div>
        </header>

        <form
          onSubmit={handleAddTask}
          className="bg-white rounded-2xl border border-[#d6e8dc] p-4 mb-6 shadow-[0_2px_10px_rgba(27,67,50,0.04)]"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Чиро бояд анҷом дод?"
              className="flex-1 bg-[#f7fbf8] border border-[#cce2d4] rounded-xl px-4 py-2.5 text-sm text-[#1f332c] placeholder:text-[#7c9a8d] focus:outline-none focus:border-[#4ea5d9] focus:bg-white transition"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="bg-[#f7fbf8] border border-[#cce2d4] rounded-xl px-3.5 py-2.5 text-sm text-[#1f332c] focus:outline-none focus:border-[#4ea5d9] focus:bg-white transition cursor-pointer"
            >
              <option value="">Бе категория</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-[#2b7a9e] hover:bg-[#236584] text-white text-sm font-medium px-6 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              + Илова
            </button>
          </div>
        </form>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ҷустуҷӯ..."
            className="flex-1 bg-white border border-[#cfe3d8] rounded-xl px-4 py-2 text-sm text-[#1f332c] placeholder:text-[#7c9a8d] focus:outline-none focus:border-[#4ea5d9] transition"
          />
          <div className="flex gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white border border-[#cfe3d8] rounded-xl px-3 py-2 text-sm text-[#2d4a3e] focus:outline-none focus:border-[#4ea5d9] transition cursor-pointer"
            >
              <option value="all">Ҳама категория</option>
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white border border-[#cfe3d8] rounded-xl px-3 py-2 text-sm text-[#2d4a3e] focus:outline-none focus:border-[#4ea5d9] transition cursor-pointer"
            >
              <option value="all">Ҳама ҳолат</option>
              <option value="active">Дар раванд</option>
              <option value="completed">Иҷрошуда</option>
            </select>
          </div>
        </div>

        <section className="space-y-2.5">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center justify-between gap-4 px-4 py-3.5 rounded-xl border transition ${
                task.is_completed
                  ? "bg-[#edf7f0] border-[#d3e8da]"
                  : "bg-white border-[#d6e8dc] hover:border-[#9ccbe6]"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <input
                  type="checkbox"
                  checked={task.is_completed}
                  onChange={() => handleToggleComplete(task)}
                  className="mt-0.5 w-4.5 h-4.5 rounded accent-[#2d7a56] cursor-pointer"
                />
                <div className="min-w-0">
                  <p
                    className={`text-[15px] leading-snug break-words ${
                      task.is_completed
                        ? "line-through text-[#6b8b7c]"
                        : "text-[#1d352c] font-medium"
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.category_name && (
                    <span
                      className={`inline-block text-xs mt-1.5 px-2.5 py-0.5 rounded-md font-medium ${
                        task.is_completed
                          ? "bg-[#d9eedf] text-[#3f6f58]"
                          : "bg-[#e3f2fa] text-[#1f6288]"
                      }`}
                    >
                      {task.category_name}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDeleteTask(task.id)}
                className="text-xs font-medium text-[#6e8a7e] hover:text-[#b44343] hover:bg-[#fdf0f0] px-2.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
              >
                Нест кардан
              </button>
            </div>
          ))}
        </section>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12 bg-white/70 border border-dashed border-[#c7dfd0] rounded-2xl mt-2">
            <p className="text-sm text-[#5b7a6c]">
              Барои ин дархост вазифае ёфт нашуд.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}