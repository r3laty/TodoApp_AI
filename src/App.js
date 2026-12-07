import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

const STORAGE_KEY = 'atelier-tasks';

function readTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [taskText, setTaskText] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;
  const visibleTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed);
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }, [filter, tasks]);

  const submitTask = (event) => {
    event.preventDefault();
    const title = taskText.trim();
    if (!title) return;

    if (editingId) {
      setTasks((currentTasks) => currentTasks.map((task) => (
        task.id === editingId ? { ...task, title } : task
      )));
      setEditingId(null);
    } else {
      setTasks((currentTasks) => [...currentTasks, {
        id: crypto.randomUUID(), title, completed: false,
      }]);
    }
    setTaskText('');
  };

  const toggleTask = (id) => {
    setTasks((currentTasks) => currentTasks.map((task) => (
      task.id === id ? { ...task, completed: !task.completed } : task
    )));
  };

  const deleteTask = (id) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTaskText('');
    }
  };

  const editTask = (task) => {
    setEditingId(task.id);
    setTaskText(task.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setTaskText('');
  };

  return (
    <div className="app-shell">
      <div className="grain" aria-hidden="true" />
      <main className="app">
        <header className="header">
          <div className="brand-lockup">
            <span className="eyebrow">Personal planner</span>
            <h1>Список задач</h1>
            <p>Порядок в делах. Пространство для важного.</p>
          </div>
          <div className="header-mark" aria-hidden="true">A</div>
        </header>

        <section className="composer card">
          <div className="section-caption">
            <span className="section-number">{editingId ? '02' : '01'}</span>
            <span>{editingId ? 'Редактировать задачу' : 'Новая задача'}</span>
          </div>
          <form className="task-form" onSubmit={submitTask}>
            <input
              type="text"
              value={taskText}
              onChange={(event) => setTaskText(event.target.value)}
              placeholder="Что нужно сделать?"
              aria-label="Название задачи"
              autoFocus
            />
            <button className="add-button" type="submit">
              <span>{editingId ? 'Сохранить' : 'Добавить'}</span>
              <span className="button-arrow" aria-hidden="true">↗</span>
            </button>
          </form>
          {editingId && <button className="cancel-button" type="button" onClick={cancelEditing}>Отменить редактирование</button>}
        </section>

        <section className="tasks-section">
          <div className="list-heading">
            <div><span className="eyebrow">На сегодня</span><h2>Ваши дела</h2></div>
            <div className="progress-note"><strong>{completedCount}</strong> из {tasks.length} выполнено</div>
          </div>

          <div className="toolbar">
            <div className="filters" role="tablist" aria-label="Фильтр задач">
              {[['all', 'Все'], ['active', 'В работе'], ['completed', 'Готово']].map(([value, label]) => (
                <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? 'filter-button active' : 'filter-button'} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
            <span className="task-count">{activeCount} {activeCount === 1 ? 'задача' : 'задач'}</span>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-symbol">✦</span>
              <p>{tasks.length === 0 ? 'Список пока пуст' : 'В этом разделе ничего нет'}</p>
              <span>{tasks.length === 0 ? 'Добавьте первую задачу — начнём.' : 'Попробуйте выбрать другой фильтр.'}</span>
            </div>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task, index) => (
                <li className={task.completed ? 'task-item completed' : 'task-item'} key={task.id} style={{ '--item-index': index }}>
                  <button type="button" className={task.completed ? 'check-button checked' : 'check-button'} onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Вернуть в работу' : 'Отметить выполненной'}>{task.completed && '✓'}</button>
                  <span className="task-title">{task.title}</span>
                  <div className="task-actions">
                    <button type="button" onClick={() => editTask(task)}>Изменить</button>
                    <button type="button" className="delete-action" onClick={() => deleteTask(task.id)}>Удалить</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="footer"><span>Сохраняется автоматически</span><span className="footer-dot">•</span><span>Atelier, 2026</span></footer>
      </main>
    </div>
  );
}

export default App;
