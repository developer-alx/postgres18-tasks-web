'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, getToken, clearToken } from '@/lib/api';

interface Category {
  id: number;
  nome: string;
  cor: string;
  total_tarefas: number;
  concluidas: number;
  pendentes: number;
}

interface Task {
  id: number;
  titulo: string;
  concluida: boolean;
  criado_em: string;
  categoria_id: number | null;
  categoria: string | null;
  categoria_cor: string | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [titulo, setTitulo] = useState('');
  const [categoriaId, setCategoriaId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [tasksData, categoriesData] = await Promise.all([
        apiFetch<Task[]>('/api/tasks'),
        apiFetch<Category[]>('/api/categories'),
      ]);
      setTasks(tasksData);
      setCategories(categoriesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    loadData();
  }, [router]);

  async function handleCreateTask(e: FormEvent) {
    e.preventDefault();
    if (!titulo.trim()) return;
    setSubmitting(true);

    try {
      await apiFetch('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          titulo: titulo.trim(),
          categoria_id: categoriaId ? Number(categoriaId) : null,
        }),
      });
      setTitulo('');
      await loadData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(task: Task) {
    try {
      await apiFetch(`/api/tasks/${task.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ concluida: !task.concluida }),
      });
      await loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDeleteTask(id: number) {
    try {
      await apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  function handleLogout() {
    clearToken();
    router.push('/login');
  }

  const filteredTasks =
    selectedCategory === 'all'
      ? tasks
      : tasks.filter((t) => t.categoria_id === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
        Carregando tarefas do PostgreSQL 18...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Tasks Lab — PostgreSQL 18</h1>
            <p className="text-xs text-slate-400">
              API Node.js + JWT + Docker + n8n Integration
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Cards de Resumo por Categoria */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Categorias ({categories.length})
            </h2>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="text-xs text-emerald-400 hover:underline cursor-pointer"
              >
                Limpar filtro
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-slate-800 border-emerald-500'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-semibold">Todas</div>
              <div className="text-xs text-slate-400 mt-1">{tasks.length} tarefas</div>
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-slate-800 border-emerald-500'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.cor || '#64748b' }}
                  />
                  <span className="text-sm font-semibold truncate">{cat.nome}</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {cat.concluidas}/{cat.total_tarefas} concluídas
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Formulário Nova Tarefa */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <form onSubmit={handleCreateTask} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Nova tarefa..."
              required
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
            />
            <select
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500 text-slate-200"
            >
              <option value="">Sem categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium rounded-lg transition cursor-pointer"
            >
              {submitting ? 'Salvando...' : 'Adicionar'}
            </button>
          </form>
        </section>

        {/* Lista de Tarefas */}
        <section className="space-y-2">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-400">
              Nenhuma tarefa encontrada neste filtro.
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.concluida}
                    onChange={() => handleToggleStatus(task)}
                    className="w-5 h-5 accent-emerald-500 cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <p
                      className={`font-medium truncate ${
                        task.concluida ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {task.titulo}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">#{task.id}</span>
                      {task.categoria && (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            backgroundColor: `${task.categoria_cor || '#3b82f6'}22`,
                            color: task.categoria_cor || '#60a5fa',
                            border: `1px solid ${task.categoria_cor || '#3b82f6'}55`,
                          }}
                        >
                          {task.categoria}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  title="Excluir tarefa"
                  className="text-xs px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition cursor-pointer shrink-0"
                >
                  Excluir
                </button>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
