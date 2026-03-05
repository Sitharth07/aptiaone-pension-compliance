import { useState, useEffect, FormEvent, Fragment } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  History, 
  Users, 
  ChevronDown, 
  Search, 
  Plus, 
  Trash2, 
  Upload, 
  Database, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare,
  BookOpen,
  ArrowRight,
  Minus,
  X
} from 'lucide-react';
import { Project, Role, Question, Document, Log, Answer, Citation } from './types';

// --- Components ---

const Login = ({ onLogin }: { onLogin: (role: Role) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'login' | 'register'>('login');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      onLogin('Admin');
    } else if (username === 'user' && password === 'user') {
      onLogin('User');
    } else {
      setError('Invalid credentials. Use admin/admin or user/user.');
    }
  };

  return (
    <div className="min-h-screen login-gradient flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-6xl flex justify-between items-center mb-12 px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            LOGO
          </div>
          <span className="text-white font-bold text-lg tracking-widest">IPSUM</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-brand-emerald rounded-sm flex items-center justify-center text-white font-bold text-xs">A</div>
          <span className="text-white font-bold text-xl tracking-tight">AptiaOne</span>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setTab('login')}
            className={`flex-1 py-6 text-sm font-bold transition-all relative ${tab === 'login' ? 'text-brand-emerald' : 'text-slate-400'}`}
          >
            Log In
            {tab === 'login' && <motion.div layoutId="tab" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-brand-emerald rounded-t-full" />}
          </button>
          <button 
            onClick={() => setTab('register')}
            className={`flex-1 py-6 text-sm font-bold transition-all relative ${tab === 'register' ? 'text-brand-emerald' : 'text-slate-400'}`}
          >
            Register
            {tab === 'register' && <motion.div layoutId="tab" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-brand-emerald rounded-t-full" />}
          </button>
        </div>

        <div className="p-10 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">User ID *</label>
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter your User ID"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Passcode *</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
                required
              />
            </div>

            {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

            <button 
              type="submit"
              className="w-full py-4 bg-brand-dark text-white rounded-full font-bold hover:bg-slate-800 transition-all shadow-lg shadow-brand-dark/20"
            >
              Log In
            </button>
          </form>

          <div className="text-center">
            <button className="text-xs font-medium text-slate-400 hover:text-brand-dark transition-colors">
              Forgot your <span className="text-brand-dark font-bold">user ID</span> or <span className="text-brand-dark font-bold">passcode</span>?
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Header = ({ 
  role, 
  setRole, 
  projects, 
  activeProject, 
  setActiveProject,
  onLogout,
  canSwitchRole
}: { 
  role: Role, 
  setRole: (r: Role) => void,
  projects: Project[],
  activeProject: Project | null,
  setActiveProject: (p: Project) => void,
  onLogout: () => void,
  canSwitchRole: boolean
}) => {
  return (
    <header className="h-16 bg-white border-bottom border-brand-border flex items-center justify-between px-6 sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-emerald rounded flex items-center justify-center text-white font-bold">A</div>
          <span className="text-xl font-bold text-brand-dark">AptiaOne</span>
        </div>
        
        <div className="relative group">
          <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-brand-border rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
            <span className="w-2 h-2 bg-brand-emerald rounded-full"></span>
            {activeProject ? activeProject.name : 'Select Project'}
            <ChevronDown size={16} />
          </button>
          <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-brand-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            <div className="p-2">
              {projects.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setActiveProject(p)}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-sm transition-colors flex items-center justify-between"
                >
                  {p.name}
                  {activeProject?.id === p.id && <CheckCircle2 size={14} className="text-brand-emerald" />}
                </button>
              ))}
              {projects.length === 0 && <div className="p-3 text-xs text-slate-400 text-center">No projects found</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {canSwitchRole && (
          <div className="flex items-center bg-slate-100 p-1 rounded-full">
            <button 
              onClick={() => setRole('User')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${role === 'User' ? 'bg-white text-brand-emerald shadow-sm' : 'text-slate-500'}`}
            >
              User
            </button>
            <button 
              onClick={() => setRole('Admin')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${role === 'Admin' ? 'bg-white text-brand-emerald shadow-sm' : 'text-slate-500'}`}
            >
              Admin
            </button>
          </div>
        )}

        <div className="flex items-center gap-3 border-l pl-6 group relative cursor-pointer">
          <div className="text-right">
            <div className="text-sm font-semibold text-brand-dark">Sarah M.</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">{role} Mode</div>
          </div>
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold border-2 border-white shadow-sm">SM</div>
          
          <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-brand-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            <div className="p-2">
              <button 
                onClick={onLogout}
                className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600 rounded-lg text-sm transition-colors flex items-center gap-2"
              >
                <X size={14} />
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

// --- Constants ---

const UI_CATEGORIES = [
  "Scheme Type",
  "Definitions",
  "Revaluation",
  "Contracting Out",
  "GMP / Contracting Out",
  "Retirement Benefits",
  "Death Benefits",
  "General"
];

const CATEGORY_MAP: Record<string, string[]> = {
  "Scheme Type": ["Scheme Type", "Scheme Information"],
  "Definitions": ["Definitions"],
  "Revaluation": ["Revaluation"],
  "Contracting Out": ["Contracting Out"],
  "GMP / Contracting Out": ["GMP / Contracting Out"],
  "Retirement Benefits": ["Retirement Benefits"],
  "Death Benefits": ["Death Benefits"],
  "General": ["General"]
};

// --- Admin Views ---

const ProjectManagement = ({ projects, refresh }: { projects: Project[], refresh: () => void }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('DB');

  const createProject = async () => {
    if (!name) return;
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type })
    });
    setName('');
    refresh();
  };

  const deleteProject = async (id: number) => {
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-brand-dark">Project Management</h2>
          <p className="text-slate-500">Create and manage client compliance workspaces.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 glass-panel p-6">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-brand-border">
                <th className="pb-4">Client Name</th>
                <th className="pb-4">Scheme Type</th>
                <th className="pb-4">Created At</th>
                <th className="pb-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {projects.map(p => (
                <tr key={p.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 font-medium text-brand-dark">{p.name}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-tight">
                      {p.type}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-500">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="py-4 text-right">
                    <button onClick={() => deleteProject(p.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel p-6 space-y-4">
          <h3 className="font-bold text-brand-dark">Create New Project</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Client Name</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
                placeholder="e.g. British Airways"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Scheme Type</label>
              <select 
                value={type}
                onChange={e => setType(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
              >
                <option value="DB">Defined Benefit (DB)</option>
                <option value="DC">Defined Contribution (DC)</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <button 
              onClick={createProject}
              className="w-full py-2 bg-brand-emerald text-white rounded-lg font-bold hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Create Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DocumentIngestion = ({ activeProject }: { activeProject: Project | null }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isIndexing, setIsIndexing] = useState(false);

  const fetchDocs = async () => {
    if (!activeProject) return;
    const res = await fetch(`/api/documents/${activeProject.id}`);
    const data = await res.json();
    setDocuments(data);
  };

  useEffect(() => { fetchDocs(); }, [activeProject]);

  const uploadFile = async () => {
    if (!activeProject) return;
    const name = `Trust_Deed_${Math.floor(Math.random() * 1000)}.pdf`;
    await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: activeProject.id, name })
    });
    fetchDocs();
  };

  const buildKnowledgeBase = async () => {
    if (!activeProject) return;
    setIsIndexing(true);
    await new Promise(r => setTimeout(r, 2000));
    await fetch('/api/documents/index', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: activeProject.id })
    });
    setIsIndexing(false);
    fetchDocs();
  };

  if (!activeProject) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <AlertCircle size={32} />
          </div>
          <h3 className="text-xl font-bold text-brand-dark">No Client Selected</h3>
          <p className="text-slate-500">Please select a project from the header to manage documents.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-brand-dark">Document Ingestion</h2>
          <p className="text-slate-500">Upload and index scheme documents for <span className="text-brand-emerald font-semibold">{activeProject.name}</span>.</p>
        </div>
        <button 
          onClick={buildKnowledgeBase}
          disabled={isIndexing || documents.length === 0}
          className="px-6 py-2 bg-brand-dark text-white rounded-lg font-bold hover:bg-slate-800 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Database size={18} />
          {isIndexing ? 'Indexing...' : 'Build Knowledge Base'}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-3 space-y-6">
          <div 
            onClick={uploadFile}
            className="border-2 border-dashed border-brand-border rounded-2xl p-12 flex flex-col items-center justify-center gap-4 hover:border-brand-emerald hover:bg-emerald-50/30 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:text-brand-emerald group-hover:bg-emerald-100 transition-all">
              <Upload size={24} />
            </div>
            <div className="text-center">
              <p className="font-bold text-brand-dark">Click to upload or drag and drop</p>
              <p className="text-sm text-slate-400">PDF, DOCX, or TXT (Max 50MB)</p>
            </div>
          </div>

          <div className="glass-panel overflow-hidden">
            <div className="px-6 py-4 border-b border-brand-border bg-slate-50/50">
              <h3 className="font-bold text-brand-dark">Document Library</h3>
            </div>
            <table className="w-full">
              <tbody className="divide-y divide-brand-border">
                {documents.map(doc => (
                  <tr key={doc.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <FileText size={18} className="text-slate-400" />
                      <span className="font-medium text-brand-dark">{doc.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        doc.status === 'Ready' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-slate-400">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {documents.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">No documents uploaded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 bg-brand-dark text-white">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Indexing Stats</h4>
            <div className="space-y-4">
              <div>
                <div className="text-2xl font-bold">{documents.length}</div>
                <div className="text-xs text-slate-400">Total Documents</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{documents.length * 42}</div>
                <div className="text-xs text-slate-400">Estimated Pages</div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between text-xs mb-1">
                  <span>Storage Used</span>
                  <span>12%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-emerald w-[12%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OperationsLog = () => {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    fetch('/api/logs').then(r => r.json()).then(setLogs);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-dark">Operations Log</h2>
        <p className="text-slate-500">Audit trail of system events and health.</p>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-brand-border bg-slate-50/50">
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Event</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-500">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-6 py-4 font-medium text-brand-dark">{log.event}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status === 'Success' ? 'bg-emerald-500' : 
                      log.status === 'Error' ? 'bg-red-500' : 'bg-blue-500'
                    }`}></div>
                    <span className="text-xs font-semibold">{log.status}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PromptTuning = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<Question>>({});
  const [tableSearch, setTableSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const fetchQuestions = async () => {
    const res = await fetch('/api/questions');
    const data = await res.json();
    setQuestions(data);
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleEdit = (q: Question) => {
    setEditingId(q.id);
    setFormData(q);
    setIsAdding(false);
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData({});
  };

  const handleSave = async () => {
    if (!formData.text || !formData.description) {
      alert("Field Name and Description are mandatory.");
      return;
    }

    const url = editingId ? `/api/questions/${editingId}` : '/api/questions';
    const method = editingId ? 'PUT' : 'POST';

    const payload = {
      ...formData,
      category: formData.category || 'General'
    };

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      setEditingId(null);
      setIsAdding(false);
      setFormData({});
      fetchQuestions();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setDeleteConfirmId(null);
      fetchQuestions();
    }
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      text: '',
      category: 'Scheme Type',
      description: '',
      type: 'String',
      valid_values: [],
      handling_logic: ''
    });
  };

  const updateValidValues = (val: string) => {
    const values = val.split(',').map(v => v.trim()).filter(v => v !== '');
    setFormData(prev => ({ ...prev, valid_values: values }));
  };

  const sortedQuestions = [...questions].sort((a, b) => {
    const indexA = UI_CATEGORIES.indexOf(a.category);
    const indexB = UI_CATEGORIES.indexOf(b.category);
    const finalIndexA = indexA === -1 ? UI_CATEGORIES.length : indexA;
    const finalIndexB = indexB === -1 ? UI_CATEGORIES.length : indexB;
    if (finalIndexA !== finalIndexB) return finalIndexA - finalIndexB;
    return a.text.localeCompare(b.text);
  });

  const filteredQuestions = sortedQuestions.filter(q => 
    q.text.toLowerCase().includes(tableSearch.toLowerCase()) ||
    q.description.toLowerCase().includes(tableSearch.toLowerCase()) ||
    q.category.toLowerCase().includes(tableSearch.toLowerCase())
  );

  const EditForm = ({ isInline = false }: { isInline?: boolean }) => (
    <div className={`${isInline ? 'bg-emerald-50/50 p-6 rounded-xl border border-emerald-100' : 'bg-white border border-brand-emerald/30 rounded-2xl p-8 shadow-xl mb-8'} space-y-6`}>
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <h3 className="text-xl font-bold text-brand-dark flex items-center gap-2">
          {isAdding ? <Plus className="text-brand-emerald" /> : <Settings className="text-brand-emerald" />}
          {isAdding ? 'Add New Field' : 'Edit Field'}
        </h3>
        <button onClick={handleCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="space-y-2 lg:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Field Name *</label>
          <input 
            type="text" 
            value={formData.text || ''}
            onChange={e => setFormData(prev => ({ ...prev, text: e.target.value }))}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
            placeholder="e.g. Has the Scheme chosen to convert GMP benefits at retirement?"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Category</label>
          <select 
            value={formData.category || 'General'}
            onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
          >
            {UI_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Type</label>
          <select 
            value={formData.type || 'String'}
            onChange={e => setFormData(prev => ({ ...prev, type: e.target.value }))}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
          >
            <option value="String">String</option>
            <option value="Rate/Method">Rate/Method</option>
            <option value="Number">Number</option>
            <option value="Integer">Integer</option>
            <option value="Boolean">Boolean</option>
            <option value="Date">Date</option>
            <option value="Enum">Enum</option>
            <option value="Enum/Method">Enum/Method</option>
            <option value="Currency">Currency</option>
            <option value="Rate">Rate</option>
          </select>
        </div>
        <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description *</label>
          <textarea 
            value={formData.description || ''}
            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none h-20 resize-none transition-all"
            placeholder="Explanation of what the field represents..."
          />
        </div>
        <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Valid Values (Comma separated)</label>
          <input 
            type="text" 
            value={formData.valid_values?.join(', ') || ''}
            onChange={e => updateValidValues(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all"
            placeholder="e.g. 0%, 1%, 2%, 2.5%, 3%"
          />
        </div>
        <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Handling Logic / Instruction</label>
          <textarea 
            value={formData.handling_logic || ''}
            onChange={e => setFormData(prev => ({ ...prev, handling_logic: e.target.value }))}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-emerald outline-none h-32 resize-none transition-all"
            placeholder="Search actuarial basis or early retirement sections for percentage assumptions..."
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
        <button 
          onClick={handleCancel} 
          className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-all"
        >
          Cancel
        </button>
        <button 
          onClick={handleSave} 
          className="px-10 py-3 bg-brand-emerald text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200"
        >
          {editingId ? 'Update Field' : 'Add Field'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto px-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-brand-dark tracking-tight">Prompt Tuning</h2>
          <p className="text-slate-500 mt-1">Manage extraction fields and compliance questions used for document analysis.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search table..."
              value={tableSearch}
              onChange={e => setTableSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-brand-border rounded-xl text-sm focus:ring-2 focus:ring-brand-emerald/20 outline-none w-64 transition-all"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 px-6 py-2.5 bg-brand-emerald text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200"
          >
            <Plus size={20} />
            Add New Field
          </button>
        </div>
      </div>

      <div className="bg-white border border-brand-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-brand-border text-left">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">Field Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">Description</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-[10%]">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">Valid Values</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">Handling Logic</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right w-[10%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {isAdding && (
                <tr>
                  <td colSpan={6} className="p-0">
                    <EditForm isInline />
                  </td>
                </tr>
              )}
              {filteredQuestions.map(q => (
                <Fragment key={q.id}>
                  {editingId === q.id ? (
                    <tr>
                      <td colSpan={6} className="p-0">
                        <EditForm isInline />
                      </td>
                    </tr>
                  ) : (
                    <tr className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="font-bold text-brand-dark leading-tight">{q.text}</div>
                        <div className="mt-1">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold uppercase tracking-tighter rounded">
                            {q.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm text-slate-600 line-clamp-3">{q.description}</p>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2 py-1 bg-emerald-50 text-brand-emerald text-[10px] font-bold uppercase tracking-widest rounded-md border border-emerald-100">
                          {q.type}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-1">
                          {q.valid_values && q.valid_values.length > 0 ? (
                            q.valid_values.map(v => (
                              <span key={v} className="px-2 py-0.5 bg-slate-50 border border-slate-100 rounded text-[10px] text-slate-600">
                                {v}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-300 italic">Any value</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-xs text-slate-500 italic line-clamp-3 leading-relaxed">
                          {q.handling_logic || 'No specific instructions provided.'}
                        </p>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {deleteConfirmId === q.id ? (
                            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-200">
                              <span className="text-[10px] font-bold text-red-500 uppercase tracking-tight">Confirm?</span>
                              <button 
                                onClick={() => handleDelete(q.id)}
                                className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all shadow-sm"
                                title="Confirm Delete"
                              >
                                <CheckCircle2 size={14} />
                              </button>
                              <button 
                                onClick={() => setDeleteConfirmId(null)}
                                className="p-1.5 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 transition-all"
                                title="Cancel"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button 
                                onClick={() => handleEdit(q)}
                                className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-400 hover:text-brand-emerald transition-all border border-transparent hover:border-emerald-100"
                                title="Edit Field"
                              >
                                <Settings size={18} />
                              </button>
                              <button 
                                onClick={() => setDeleteConfirmId(q.id)}
                                className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-400 hover:text-red-500 transition-all border border-transparent hover:border-red-100"
                                title="Delete Field"
                              >
                                <Trash2 size={18} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {filteredQuestions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Search size={40} className="opacity-20" />
                      <p className="font-medium">No extraction fields found.</p>
                      {tableSearch && (
                        <button onClick={() => setTableSearch('')} className="text-brand-emerald font-bold hover:underline">
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- User Views ---

const UserWorkspace = ({ activeProject }: { activeProject: Project | null }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [customQuery, setCustomQuery] = useState('');
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/questions').then(r => r.json()).then(data => {
      setQuestions(data);
      setExpandedCategories(UI_CATEGORIES.slice(0, 3));
    });
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const matchingCategories = UI_CATEGORIES.filter(uiCat => {
        const dbCats = CATEGORY_MAP[uiCat];
        return questions.some(q => 
          dbCats.includes(q.category) && 
          q.text.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
      setExpandedCategories(matchingCategories);
    }
  }, [searchTerm, questions]);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const toggleCategorySelect = (category: string, categoryQuestions: Question[]) => {
    const categoryIds = categoryQuestions.map(q => q.id);
    const allSelected = categoryIds.every(id => selectedIds.includes(id));
    
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !categoryIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...categoryIds])));
    }
  };

  const toggleSelectAll = () => {
    const filteredQuestions = questions.filter(q => q.text.toLowerCase().includes(searchTerm.toLowerCase()));
    const allFilteredIds = filteredQuestions.map(q => q.id);
    const areAllSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selectedIds.includes(id));

    if (areAllSelected) {
      setSelectedIds(prev => prev.filter(id => !allFilteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const runAnalysis = async () => {
    if (!activeProject) {
      alert("Please select a project first.");
      return;
    }
    if (selectedIds.length === 0) return;
    
    setIsAnalyzing(true);
    const newAnswers: Answer[] = [];
    try {
      for (const qId of selectedIds) {
        const res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectId: activeProject.id, questionId: qId })
        });
        if (res.ok) {
          newAnswers.push(await res.json());
        }
      }
      setAnswers(prev => [...newAnswers, ...prev]);
      setSelectedIds([]);
    } catch (err) {
      console.error("Analysis failed", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCustomQuery = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeProject) {
      alert("Please select a project first.");
      return;
    }
    if (!customQuery.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: activeProject.id, customQuestion: customQuery })
      });
      if (res.ok) {
        const ans = await res.json();
        setAnswers(prev => [ans, ...prev]);
        setCustomQuery('');
      }
    } catch (err) {
      console.error("Custom query failed", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredQuestions = questions.filter(q => q.text.toLowerCase().includes(searchTerm.toLowerCase()));
  
  const groupedQuestions = UI_CATEGORIES.reduce((acc, uiCat) => {
    const dbCats = CATEGORY_MAP[uiCat];
    acc[uiCat] = filteredQuestions.filter(q => dbCats.includes(q.category));
    return acc;
  }, {} as Record<string, Question[]>);

  const allFilteredIds = filteredQuestions.map(q => q.id);
  const isAllSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selectedIds.includes(id));
  const isAnySelected = allFilteredIds.some(id => selectedIds.includes(id));

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-brand-bg w-full">
      {/* Pane A: Selection Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="border-r border-brand-border bg-white flex flex-col overflow-hidden whitespace-nowrap"
      >
        <div className="p-5 pb-2 space-y-4 min-w-[320px]">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-brand-dark flex items-center gap-2 text-lg tracking-tight">
              <BookOpen size={20} className="text-brand-emerald" />
              Compliance Questions
            </h3>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search questions..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-brand-border rounded-xl text-sm focus:ring-2 focus:ring-brand-emerald/20 focus:border-brand-emerald outline-none transition-all"
            />
          </div>

          <div 
            onClick={toggleSelectAll}
            className="flex items-center gap-3 px-2 py-1 cursor-pointer group"
          >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              isAllSelected
                ? 'bg-brand-emerald border-brand-emerald' 
                : isAnySelected
                  ? 'bg-brand-emerald/20 border-brand-emerald'
                  : 'border-slate-300 group-hover:border-brand-emerald'
            }`}>
              {isAllSelected ? (
                <CheckCircle2 size={12} className="text-white" />
              ) : isAnySelected ? (
                <Minus size={12} className="text-brand-emerald" />
              ) : null}
            </div>
            <span className="text-sm font-semibold text-slate-600 group-hover:text-brand-dark transition-colors">
              Select All Questions
            </span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto px-3 min-w-[320px] py-2">
          {UI_CATEGORIES.map(category => {
            const categoryQuestions = groupedQuestions[category] || [];
            if (searchTerm && categoryQuestions.length === 0) return null;
            
            const isExpanded = expandedCategories.includes(category);
            const catSelectedCount = categoryQuestions.filter(q => selectedIds.includes(q.id)).length;
            const isCatAllSelected = categoryQuestions.length > 0 && catSelectedCount === categoryQuestions.length;
            const isCatAnySelected = catSelectedCount > 0 && !isCatAllSelected;

            return (
              <div key={category} className="mb-1">
                <div className={`flex items-center transition-colors rounded-xl ${isExpanded ? 'bg-slate-50' : 'hover:bg-slate-50'}`}>
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCategorySelect(category, categoryQuestions);
                    }}
                    className="pl-4 pr-2 py-3 cursor-pointer group"
                  >
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                      isCatAllSelected
                        ? 'bg-brand-emerald border-brand-emerald' 
                        : isCatAnySelected
                          ? 'bg-brand-emerald/20 border-brand-emerald'
                          : 'border-slate-300 group-hover:border-brand-emerald'
                    }`}>
                      {isCatAllSelected ? (
                        <CheckCircle2 size={12} className="text-white" />
                      ) : isCatAnySelected ? (
                        <Minus size={12} className="text-brand-emerald" />
                      ) : null}
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleCategory(category)}
                    className="flex-1 pr-4 py-3 flex items-center justify-between text-left"
                  >
                    <span className="text-[14px] font-bold text-brand-dark truncate pr-2 tracking-tight">{category}</span>
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown size={18} className="text-slate-400" />
                    </motion.div>
                  </button>
                </div>
                
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="py-1 space-y-0.5">
                        {categoryQuestions.length > 0 ? (
                          categoryQuestions.map(q => (
                            <div 
                              key={q.id}
                              onClick={() => toggleSelect(q.id)}
                              className={`py-2 px-3 pl-10 rounded-xl cursor-pointer transition-all flex gap-3 items-start ${
                                selectedIds.includes(q.id) 
                                  ? 'bg-emerald-50/50 text-brand-emerald' 
                                  : 'hover:bg-slate-50 text-slate-500'
                              }`}
                            >
                              <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all shrink-0 ${
                                selectedIds.includes(q.id) ? 'bg-brand-emerald border-brand-emerald' : 'border-slate-300'
                              }`}>
                                {selectedIds.includes(q.id) && <CheckCircle2 size={10} className="text-white" />}
                              </div>
                              <span className={`text-[12px] leading-relaxed whitespace-normal ${selectedIds.includes(q.id) ? 'font-medium' : 'font-normal'}`}>{q.text}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 text-[10px] text-slate-400 italic text-center">No questions in this category</div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="p-4 min-w-[320px]">
          <button 
            onClick={runAnalysis}
            disabled={selectedIds.length === 0 || isAnalyzing}
            className="w-full py-3.5 bg-brand-emerald text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200/50 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isAnalyzing ? 'Analyzing...' : `Run Compliance Check (${selectedIds.length})`}
            {!isAnalyzing && <ArrowRight size={18} />}
          </button>
        </div>
      </motion.aside>

      {/* Pane B: Analysis Feed */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute left-4 top-4 z-10 p-2 bg-white border border-brand-border rounded-lg shadow-sm text-brand-emerald hover:bg-slate-50 transition-all"
          >
            <BookOpen size={20} />
          </button>
        )}
        
        <div className="flex-1 overflow-y-auto p-8 space-y-6 max-w-5xl mx-auto w-full">
          <AnimatePresence>
            {answers.map(ans => (
              <motion.div 
                key={ans.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-8 space-y-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <MessageSquare size={14} />
                    AI Analysis
                  </div>
                  <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                    ans.confidence === 'High' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    {ans.confidence} Confidence
                  </div>
                </div>
                <div className="text-2xl font-bold text-brand-dark">
                  {ans.question_id ? questions.find(q => q.id === ans.question_id)?.text : 'Custom Query'}
                </div>
                <div className="text-slate-600 leading-relaxed text-lg">
                  {ans.text}
                </div>
                <div className="flex flex-wrap gap-3 pt-4 border-t border-brand-border">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider w-full mb-1">Sources</span>
                  {ans.citations.map((c, i) => (
                    <button 
                      key={i}
                      onClick={() => setActiveCitation(c)}
                      className="px-4 py-2 bg-slate-50 hover:bg-brand-emerald hover:text-white text-slate-600 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 border border-brand-border group"
                    >
                      <FileText size={14} className="group-hover:text-white" />
                      {c.doc}, p.{c.page}
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {answers.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-6 py-20">
              <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-xl border border-brand-border">
                <MessageSquare size={48} className="text-brand-emerald/20" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-brand-dark">Ready for Analysis</h3>
                <p className="max-w-md mx-auto">Select questions from the library on the left or type a custom query below to start the compliance check.</p>
              </div>
            </div>
          )}
        </div>

        {/* Hybrid Chat Interface */}
        <div className="p-8 bg-white border-t border-brand-border">
          <form onSubmit={handleCustomQuery} className="relative max-w-5xl mx-auto">
            <input 
              type="text" 
              value={customQuery}
              onChange={e => setCustomQuery(e.target.value)}
              placeholder="Ask a custom compliance question..."
              className="w-full pl-8 pr-20 py-5 bg-slate-50 border border-brand-border rounded-3xl focus:ring-2 focus:ring-brand-emerald outline-none transition-all shadow-sm text-lg"
            />
            <button 
              type="submit"
              disabled={isAnalyzing || !customQuery.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-brand-dark text-white rounded-2xl flex items-center justify-center hover:bg-slate-800 transition-all disabled:opacity-50 shadow-lg shadow-brand-dark/20"
            >
              <ArrowRight size={24} />
            </button>
          </form>
        </div>
      </main>

      {/* Pane C: Evidence Viewer */}
      <AnimatePresence>
        {activeCitation && (
          <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="w-[600px] border-l border-brand-border bg-white flex flex-col shadow-2xl z-40"
          >
            <div className="p-4 border-b border-brand-border flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-emerald/10 text-brand-emerald rounded flex items-center justify-center">
                  <FileText size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-brand-dark text-sm">{activeCitation.doc}</h4>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Page {activeCitation.page}</p>
                </div>
              </div>
              <button onClick={() => setActiveCitation(null)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 bg-slate-100/50">
              <div className="bg-white p-10 shadow-sm border border-brand-border min-h-full font-serif text-slate-800 leading-loose relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-brand-emerald/20"></div>
                <p className="mb-4 text-slate-300">... previous clauses ...</p>
                <div className="bg-yellow-100/80 p-4 rounded border-l-4 border-yellow-400 my-6">
                  <span className="font-bold">Clause {activeCitation.page}.{Math.floor(Math.random()*10)}:</span> {activeCitation.text}
                </div>
                <p className="text-slate-300">... subsequent rules and regulations governing the scheme administration and member benefits as defined in the 2023 amendment ...</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<Role>('User');
  const [canSwitchRole, setCanSwitchRole] = useState(false);
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const fetchProjects = async () => {
    const res = await fetch('/api/projects');
    const data = await res.json();
    setProjects(data);
    if (data.length > 0 && !activeProject) {
      setActiveProject(data[0]);
    }
  };

  useEffect(() => { 
    if (isAuthenticated) {
      fetchProjects(); 
    }
  }, [isAuthenticated]);

  const handleLogin = (selectedRole: Role) => {
    setRole(selectedRole);
    setIsAuthenticated(true);
    setCanSwitchRole(selectedRole === 'Admin');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setRole('User');
    setCanSwitchRole(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="h-screen flex flex-col">
      <Header 
        role={role} 
        setRole={setRole} 
        projects={projects}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
        onLogout={handleLogout}
        canSwitchRole={canSwitchRole}
      />

      <div className="flex-1 flex overflow-hidden">
        {role === 'Admin' ? (
          <>
            <aside className="w-64 bg-brand-dark flex flex-col p-4 gap-2 shrink-0">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-4 mb-4">Command Center</div>
              <button 
                onClick={() => setActiveTab('projects')}
                className={`sidebar-item ${activeTab === 'projects' ? 'active' : ''}`}
              >
                <LayoutDashboard size={20} />
                Projects
              </button>
              <button 
                onClick={() => setActiveTab('ingestion')}
                className={`sidebar-item ${activeTab === 'ingestion' ? 'active' : ''}`}
              >
                <Upload size={20} />
                Ingestion
              </button>
              <button 
                onClick={() => setActiveTab('tuning')}
                className={`sidebar-item ${activeTab === 'tuning' ? 'active' : ''}`}
              >
                <Settings size={20} />
                Prompt Tuning
              </button>
              <button 
                onClick={() => setActiveTab('logs')}
                className={`sidebar-item ${activeTab === 'logs' ? 'active' : ''}`}
              >
                <History size={20} />
                Operations
              </button>
              
              <div className="mt-auto pt-4 border-t border-white/10">
                <div className="sidebar-item">
                  <Users size={20} />
                  Team
                </div>
              </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto bg-slate-50">
              {activeTab === 'projects' && <ProjectManagement projects={projects} refresh={fetchProjects} />}
              {activeTab === 'ingestion' && <DocumentIngestion activeProject={activeProject} />}
              {activeTab === 'logs' && <OperationsLog />}
              {activeTab === 'tuning' && <PromptTuning />}
            </main>
          </>
        ) : (
          <UserWorkspace activeProject={activeProject} />
        )}
      </div>
    </div>
  );
}
