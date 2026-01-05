"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

export default function Dashboard() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  /* ---------------- AUTH ---------------- */
  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.push("/login");
      else {
        setUserEmail(data.user.email || "");
        fetchTasks();
      }
    };
    loadUser();
  }, []);

  /* ---------------- FETCH ---------------- */
  const fetchTasks = async () => {
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setTasks(data);
  };

  /* ---------------- ADD ---------------- */
  const addTask = async () => {
    if (!newTask.trim()) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    await supabase.from("tasks").insert({
      title: newTask,
      user_id: user.id,
    });

    setNewTask("");
    fetchTasks();
  };

  /* ---------------- DELETE ---------------- */
  const deleteTask = async (id: string) => {
    await supabase.from("tasks").delete().eq("id", id);
    fetchTasks();
  };

  /* ---------------- TOGGLE COMPLETE ---------------- */
  const toggleComplete = async (task: Task) => {
    await supabase
      .from("tasks")
      .update({ completed: !task.completed })
      .eq("id", task.id);

    fetchTasks();
  };

  /* ---------------- EDIT ---------------- */
  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditValue(task.title);
  };

  const saveEdit = async (id: string) => {
    if (!editValue.trim()) return;

    await supabase.from("tasks").update({ title: editValue }).eq("id", id);

    setEditingId(null);
    setEditValue("");
    fetchTasks();
  };

  /* ---------------- LOGOUT ---------------- */
  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center pt-12">
      <div className="w-full max-w-xl bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-gray-600">
              Logged in as: {userEmail}
            </p>
          </div>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-md"
          >
            Logout
          </button>
        </div>

        <hr className="mb-4" />

        <h2 className="text-lg font-semibold mb-3">Your Tasks</h2>

        {/* ADD */}
        <div className="flex gap-2 mb-4">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Enter new task..."
            className="flex-1 border rounded-md px-3 py-2"
          />
          <button
            onClick={addTask}
            className="bg-blue-500 text-white px-4 rounded-md"
          >
            Add Task
          </button>
        </div>

        {/* LIST */}
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex justify-between items-center border rounded-md px-3 py-2"
            >
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleComplete(task)}
                />

                {editingId === task.id ? (
                  <input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && saveEdit(task.id)
                    }
                    className="flex-1 border px-2 py-1 rounded-md"
                    autoFocus
                  />
                ) : (
                  <span
                    className={`${
                      task.completed
                        ? "line-through text-gray-400"
                        : ""
                    }`}
                  >
                    {task.title}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                {editingId === task.id ? (
                  <button
                    onClick={() => saveEdit(task.id)}
                    className="text-green-600"
                  >
                    ✔
                  </button>
                ) : (
                  <button
                    onClick={() => startEdit(task)}
                    className="text-yellow-600"
                  >
                    ✏️
                  </button>
                )}

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-600"
                >
                  ❌
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
