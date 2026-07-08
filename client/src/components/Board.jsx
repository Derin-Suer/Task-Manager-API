import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Ticket from './Ticket.jsx';
import TicketModal from './TicketModal.jsx';

const FILTERS = ['all', 'high', 'medium', 'low'];

export default function Board({ token, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getTasks(token);
      setTasks(Array.isArray(data) ? data : data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(task) {
    const prev = tasks;
    setTasks((t) =>
      t.map((x) => (x._id === task._id ? { ...x, completed: !x.completed } : x))
    );
    try {
      await api.updateTask(token, task._id, { completed: !task.completed });
    } catch (err) {
      setTasks(prev);
      setError(err.message);
    }
  }

  async function handleDelete(task) {
    const prev = tasks;
    setTasks((t) => t.filter((x) => x._id !== task._id));
    try {
      await api.deleteTask(token, task._id);
    } catch (err) {
      setTasks(prev);
      setError(err.message);
    }
  }

  function openNewTicket() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditTicket(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleSave(values) {
    if (editingTask) {
      const updated = await api.updateTask(token, editingTask._id, values);
      setTasks((t) => t.map((x) => (x._id === editingTask._id ? { ...x, ...values } : x)));
    } else {
      const created = await api.createTask(token, values);
      setTasks((t) => [...t, created.task || created]);
    }
    setModalOpen(false);
  }

  const visibleTasks =
    filter === 'all' ? tasks : tasks.filter((t) => t.priority === filter);

  const openCount = tasks.filter((t) => !t.completed).length;

  return (
    <>
      <div className="board-head">
        <div>
          <h1 className="board-title">Open manifest</h1>
          <div className="board-sub">
            {loading ? 'loading…' : `${openCount} open · ${tasks.length} total`}
          </div>
        </div>
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
        <button className="new-ticket-btn" onClick={openNewTicket}>
          + New ticket
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {!loading && visibleTasks.length === 0 && (
        <div className="empty-state">
          <div className="empty-title">Nothing here</div>
          {filter === 'all'
            ? 'Create your first ticket to start the manifest.'
            : `No ${filter} priority tickets right now.`}
        </div>
      )}

      <div className="ticket-list">
        {visibleTasks.map((task, i) => (
          <Ticket
            key={task._id}
            task={task}
            index={i}
            onToggle={handleToggle}
            onEdit={openEditTicket}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {modalOpen && (
        <TicketModal
          initial={editingTask}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </>
  );
}
