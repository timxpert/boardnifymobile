import React, { useState, useEffect, useCallback } from 'react';
import { Menu, Search, Plus, Filter, MoreHorizontal, Pencil, Calendar, Flag, X, Trash2, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import FeatureFeedback from './FeatureFeedback';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#B4A5FA' },
  { id: 'inprogress', title: 'In Progress', color: '#6366f1' },
  { id: 'done', title: 'Done', color: '#10b981' }
];

// --- Components ---

const TaskCard = ({ task, onEdit, onDelete, isClient = false, isOverlay = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id, data: { task }, disabled: isClient });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const priorityColors = {
    high: { bg: '#FFF0EB', text: '#D95F2B' },
    medium: { bg: '#F0EFFF', text: '#6366f1' },
    low: { bg: '#F0FDF4', text: '#15803d' }
  };

  const pColor = priorityColors[task.priority?.toLowerCase()] || priorityColors.medium;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border border-border rounded-xl p-4 bg-white shadow-sm touch-none ${isOverlay ? 'shadow-xl scale-105' : ''}`}
      onContextMenu={(e) => {
        if (isClient) return;
        e.preventDefault();
        onDelete(task.id);
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2" {...(!isClient ? { ...attributes, ...listeners } : {})}>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase" style={{ backgroundColor: pColor.bg, color: pColor.text }}>
            {task.priority || 'MEDIUM'}
          </span>
        </div>
        {!isClient && (
          <button 
            onClick={() => onEdit(task)}
            className="w-8 h-8 bg-softBg text-primary rounded-lg flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
          >
            <Pencil size={14} />
          </button>
        )}
      </div>
      <h4 className="font-semibold text-darkText text-md mb-2 leading-tight">{task.title}</h4>
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs font-medium">
          <Calendar size={14} />
          <span>{task.due_date ? format(new Date(task.due_date), 'MMM d') : 'No date'}</span>
        </div>
        <div className="w-6 h-6 rounded-full overflow-hidden border border-border">
          <img src={`https://ui-avatars.com/api/?name=${task.title}&background=random`} alt="Task" />
        </div>
      </div>
    </div>
  );
};

const TaskModal = ({ isOpen, onClose, onSave, task = null }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDueDate(task.due_date || '');
      setPriority(task.priority || 'medium');
    } else {
      setTitle('');
      setDueDate(format(new Date(), 'yyyy-MM-dd'));
      setPriority('medium');
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
      />
      <motion.div 
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        className="relative w-full max-w-md bg-white rounded-t-3xl p-8 pb-12 shadow-2xl"
      >
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8" />
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-darkText">{task ? 'Edit Task' : 'New Task'}</h3>
          <button onClick={onClose} className="p-2 bg-softBg rounded-full text-gray-400"><X size={20} /></button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Task Title</label>
            <input 
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-darkText focus:ring-2 focus:ring-primary outline-none"
              placeholder="What needs to be done?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Due Date</label>
              <input 
                type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-darkText focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Priority</label>
              <select 
                value={priority} onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-darkText focus:ring-2 focus:ring-primary outline-none appearance-none"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <button 
            onClick={() => onSave({ title, due_date: dueDate, priority })}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 mt-4 active:scale-95 transition-transform"
          >
            {task ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default function TaskTracker() {
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const isClient = !!clientToken;

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [designerId, setDesignerId] = useState(isClient ? null : user?.id);

  useEffect(() => {
    if (isClient && !designerId) {
      fetchDesignerId();
    }
  }, [isClient, designerId]);

  const fetchDesignerId = async () => {
    const { data } = await supabase.from('client_invites').select('designer_id').eq('token', clientToken).single();
    if (data) setDesignerId(data.designer_id);
  };

  const TopBar = () => {
    const { setDrawerOpen } = useStore();
    const { profile } = useAuth();
    return (
      <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20 border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => setDrawerOpen(true)} className="text-primary p-1 -ml-1">
            <Menu size={24} />
          </button>
          <h1 className="text-xl font-bold text-primary">Boardnify</h1>
        </div>
        <div className="flex items-center gap-3 text-gray-500">
          <FeatureFeedback feature="tasktracker" isDesigner={!isClient} />
          <div className="flex items-center gap-2 ml-1">
            <div className="text-right hidden xs:block">
              <p className="text-[10px] font-bold text-darkText leading-tight">{isClient ? clientName : profile?.username}</p>
              <p className="text-[9px] text-gray-400 uppercase tracking-tighter">{isClient ? 'Client' : 'Designer'}</p>
            </div>
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 border border-white">
              <img src={isClient ? `https://ui-avatars.com/api/?name=${clientName}&background=B4A5FA&color=fff` : (profile?.avatar_url || "https://i.pravatar.cc/150?img=11")} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchTasks = useCallback(async () => {
    if (!designerId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('designer_id', designerId)
      .order('created_at', { ascending: false });

    if (!error) setTasks(data || []);
    setLoading(false);
  }, [designerId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleDragStart = (event) => {
    const { active } = event;
    setActiveTask(tasks.find(t => t.id === active.id));
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || isClient) return;

    const activeId = active.id;
    const overId = over.id;

    // Check if dropped over a column or another task
    let newStatus = overId;
    if (tasks.find(t => t.id === overId)) {
      newStatus = tasks.find(t => t.id === overId).status;
    }

    if (!COLUMNS.find(c => c.id === newStatus)) return;

    const task = tasks.find(t => t.id === activeId);
    if (task.status === newStatus) return;

    // Optimistic Update
    setTasks(prev => prev.map(t => t.id === activeId ? { ...t, status: newStatus } : t));

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', activeId);

    if (error) fetchTasks(); // Revert on error
  };

  const handleSaveTask = async (taskData) => {
    if (editingTask) {
      // Update
      const { data, error } = await supabase
        .from('tasks')
        .update(taskData)
        .eq('id', editingTask.id)
        .select();

      if (!error) {
        setTasks(prev => prev.map(t => t.id === editingTask.id ? data[0] : t));
      }
    } else {
      // Create
      const newTask = {
        ...taskData,
        designer_id: designerId,
        status: 'todo',
        created_at: new Date().toISOString()
      };

      // Optimistic
      const tempId = Math.random().toString();
      setTasks(prev => [{ ...newTask, id: tempId }, ...prev]);

      const { data, error } = await supabase
        .from('tasks')
        .insert(newTask)
        .select();

      if (!error) {
        setTasks(prev => prev.map(t => t.id === tempId ? data[0] : t));
      } else {
        fetchTasks();
      }
    }
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      setTasks(prev => prev.filter(t => t.id !== taskId));
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) fetchTasks();
    }
  };

  return (
    <div className="min-h-full bg-white relative pb-32">
      <TopBar />
      
      <div className="px-6 py-6">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-darkText mb-1">Task Tracker</h2>
          <p className="text-gray-500 text-sm">Organize your creative workflow</p>
        </header>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-8 -mx-6 px-6 snap-x snap-mandatory scrollbar-hide">
            {COLUMNS.map(col => (
              <div key={col.id} className="w-[300px] flex-shrink-0 snap-center">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-darkText">{col.title}</h3>
                    <span className="bg-softBg text-primary text-xs font-bold px-2.5 py-1 rounded-full">
                      {tasks.filter(t => t.status === col.id).length}
                    </span>
                  </div>
                </div>

                <SortableContext
                  items={tasks.filter(t => t.status === col.id).map(t => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4 min-h-[500px] bg-softBg/30 p-2 rounded-2xl border-2 border-dashed border-transparent transition-colors hover:border-softBg">
                    {tasks
                      .filter(t => t.status === col.id)
                      .map(task => (
                        <TaskCard 
                          key={task.id} 
                          task={task} 
                          isClient={isClient}
                          onEdit={(t) => { setEditingTask(t); setIsModalOpen(true); }}
                          onDelete={handleDeleteTask}
                        />
                      ))}
                  </div>
                </SortableContext>
              </div>
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard task={activeTask} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {!isClient && (
        <button 
          onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
          className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/40 active:scale-90 transition-transform z-30"
        >
          <Plus size={28} />
        </button>
      )}

      <AnimatePresence>
        <TaskModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleSaveTask}
          task={editingTask}
        />
      </AnimatePresence>

      <FeatureFeedback feature="tasktracker" isDesigner={!isClient} />
    </div>
  );
}
