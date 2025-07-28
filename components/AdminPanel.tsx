import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Department, Subject, Unit, Video, Note, Quiz, AppSettings, ResourceItem } from '../types';
import { api } from '../services/api';
import { generateUnitSuggestions } from '../services/geminiService';
import { UsersIcon, BookOpenIcon, PlusIcon, ScienceIcon, HumanitiesIcon, TrashIcon, DashboardIcon, ICONS, DefaultIcon, SparklesIcon, FileDownIcon, SettingsIcon, PackageIcon, Edit3Icon, CheckIcon, XIcon } from '../constants';

type AdminView = 'dashboard' | 'codes' | 'content' | 'settings';

// --- Helper Components ---
const AdminHeader: React.FC<{ onLogout: () => void }> = ({ onLogout }) => (
    <header className="p-4 flex justify-between items-center bg-white dark:bg-dark-surface shadow-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl text-brand dark:text-white">RemPro Admin</h1>
        </div>
        <button onClick={onLogout} className="text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-brand dark:hover:text-accent">Logout</button>
    </header>
);

const AdminTab: React.FC<{ title: string; icon: React.ReactNode; isActive: boolean; onClick: () => void; }> = ({ title, icon, isActive, onClick }) => (
    <button onClick={onClick} className={`flex items-center gap-3 px-4 py-3 rounded-t-lg border-b-4 font-semibold transition-colors ${isActive ? 'border-brand dark:border-accent text-brand dark:text-accent' : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-white'}`}>
        {icon}
        <span>{title}</span>
    </button>
);

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg flex items-center gap-4">
        <div className="p-3 bg-brand/10 dark:bg-accent/10 rounded-full text-brand dark:text-accent">{icon}</div>
        <div>
            <p className="text-3xl font-bold font-heading text-gray-800 dark:text-white">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        </div>
    </div>
);

// --- Main Views ---
const DashboardView: React.FC = () => {
    const [stats, setStats] = useState({ totalUsers: 0, codesUsed: 0, codesUnused: 0 });
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        api.admin.getDashboardStats().then(data => {
            setStats(data);
            setIsLoading(false);
        });
    }, []);

    if(isLoading) return <div className="text-center p-8">Loading dashboard...</div>;

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Registered Users" value={stats.totalUsers} icon={<UsersIcon />} />
                <StatCard title="Codes Used" value={stats.codesUsed} icon={<BookOpenIcon />} />
                <StatCard title="Codes Unused" value={stats.codesUnused} icon={<PlusIcon />} />
            </div>
            <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg">
                <h3 className="font-heading text-xl mb-4 text-gray-800 dark:text-white">Admin Dashboard</h3>
                <p className="text-gray-600 dark:text-gray-300">Welcome to the admin panel. Use the tabs above to manage content, registration codes, and application settings. The Global Announcement for students can now be managed in the <span className="font-bold text-brand dark:text-accent">Settings</span> tab.</p>
            </div>
        </div>
    );
};

const CodesView: React.FC = () => {
    const [codes, setCodes] = useState<{ [key: string]: { used: boolean; deviceId: string | null; department: Department } }>({});
    const [isLoading, setIsLoading] = useState(true);
    const [newCodeDept, setNewCodeDept] = useState<Department>(Department.Natural);
    const [numToGenerate, setNumToGenerate] = useState(10);
    const [generating, setGenerating] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // State for editing
    const [editingCodeKey, setEditingCodeKey] = useState<string | null>(null);
    const [editingData, setEditingData] = useState<{ code: string; department: Department }>({ code: '', department: Department.Natural });

    const fetchCodes = useCallback(async () => {
        setIsLoading(true);
        const fetchedCodes = await api.admin.getCodes();
        setCodes(fetchedCodes);
        setIsLoading(false);
    }, []);

    useEffect(() => { fetchCodes(); }, [fetchCodes]);
    
    const handleGenerateCodes = async () => {
      setGenerating(true);
      await api.admin.addCodes(newCodeDept, numToGenerate);
      await fetchCodes();
      setGenerating(false);
    };

    const handleExportCSV = () => {
        const headers = "Code,Status,Department,DeviceID\n";
        const rows = Object.entries(codes).map(([code, data]) => 
            `"${code}","${data.used ? 'Used' : 'Unused'}","${data.department}","${data.deviceId || ''}"`
        ).join("\n");
        const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
        const link = document.createElement("a");
        link.setAttribute("href", csvContent);
        link.setAttribute("download", `rempro_codes_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleEditClick = (code: string, data: { department: Department }) => {
        setEditingCodeKey(code);
        setEditingData({ code: code, department: data.department });
    };

    const handleCancel = () => {
        setEditingCodeKey(null);
    };

    const handleSave = async () => {
        if (!editingCodeKey || !editingData.code.trim()) return;
        await api.admin.updateCode(editingCodeKey, editingData.code, editingData.department);
        setEditingCodeKey(null);
        fetchCodes();
    };

    const handleDelete = async (code: string) => {
        if(window.confirm(`Are you sure you want to delete the code "${code}"? This action is permanent.`)) {
            await api.admin.deleteCode(code);
            fetchCodes();
        }
    };

    const filteredCodes = useMemo(() => {
        return Object.entries(codes).filter(([code, data]) => 
            code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (data.deviceId && data.deviceId.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [codes, searchTerm]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-heading text-xl text-gray-800 dark:text-white">Existing Codes ({filteredCodes.length})</h3>
                    <input type="text" placeholder="Search codes..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="p-2 border rounded-md dark:bg-dark-subtle dark:border-gray-600"/>
                </div>
                {isLoading ? <p>Loading codes...</p> : (
                    <div className="overflow-auto max-h-[60vh]">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                           <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-dark-subtle dark:text-gray-300 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Code</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Department</th>
                                    <th scope="col" className="px-6 py-3">Device ID</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCodes.map(([code, data]) => {
                                    const isEditing = editingCodeKey === code;
                                    return (
                                        <tr key={code} className="bg-white dark:bg-dark-surface border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-dark-subtle/50 h-[64px]">
                                            {isEditing ? (
                                                <>
                                                    <td className="px-4 py-2">
                                                        <input type="text" value={editingData.code} onChange={e => setEditingData({...editingData, code: e.target.value.toUpperCase()})} className="p-2 w-full font-mono border rounded-md dark:bg-dark-subtle dark:border-gray-600"/>
                                                    </td>
                                                    <td className="px-6 py-2">
                                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${data.used ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'}`}>
                                                            {data.used ? 'Used' : 'Unused'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2">
                                                        <select value={editingData.department} onChange={e => setEditingData({...editingData, department: e.target.value as Department})} className="p-2 w-full border rounded-md dark:bg-dark-subtle dark:border-gray-600">
                                                            <option>{Department.Natural}</option>
                                                            <option>{Department.Social}</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-6 py-2 font-mono text-xs">{data.deviceId || 'N/A'}</td>
                                                    <td className="px-6 py-2">
                                                        <div className="flex items-center gap-2">
                                                            <button onClick={handleSave} title="Save Changes" className="text-green-600 hover:text-green-800 p-1"><CheckIcon className="w-5 h-5"/></button>
                                                            <button onClick={handleCancel} title="Cancel" className="text-gray-500 hover:text-gray-700 p-1"><XIcon className="w-5 h-5"/></button>
                                                        </div>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td scope="row" className="px-6 py-4 font-mono font-medium text-gray-900 dark:text-white whitespace-nowrap">{code}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${data.used ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'}`}>
                                                            {data.used ? 'Used' : 'Unused'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">{data.department}</td>
                                                    <td className="px-6 py-4 font-mono text-xs">{data.deviceId || 'N/A'}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button onClick={() => handleEditClick(code, data)} title="Edit Code" className="text-blue-600 hover:text-blue-800 p-1"><Edit3Icon className="w-5 h-5"/></button>
                                                            <button onClick={() => handleDelete(code)} title="Delete Code" className="text-red-600 hover:text-red-800 p-1"><TrashIcon className="w-5 h-5"/></button>
                                                        </div>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg space-y-6">
                <div>
                    <h3 className="font-heading text-xl mb-4 text-gray-800 dark:text-white">Generate New Codes</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of codes</label>
                            <input type="number" value={numToGenerate} onChange={e => setNumToGenerate(Math.max(1, parseInt(e.target.value, 10)))} className="mt-1 block w-full p-2 border-gray-300 rounded-md dark:bg-dark-subtle dark:border-gray-600"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                            <select value={newCodeDept} onChange={(e) => setNewCodeDept(e.target.value as Department)} className="mt-1 block w-full p-2 border-gray-300 rounded-md dark:bg-dark-subtle dark:border-gray-600">
                                <option>{Department.Natural}</option>
                                <option>{Department.Social}</option>
                            </select>
                        </div>
                        <button onClick={handleGenerateCodes} disabled={generating} className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-light text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400">
                        {generating ? 'Generating...' : <><PlusIcon className="w-5 h-5" /> Generate Codes</>}
                        </button>
                    </div>
                </div>
                <div>
                     <h3 className="font-heading text-xl mb-4 text-gray-800 dark:text-white">Export</h3>
                     <button onClick={handleExportCSV} className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <FileDownIcon className="w-5 h-5" /> Export to CSV
                    </button>
                </div>
            </div>
        </div>
    );
};

const AddSubjectModal: React.FC<{ department: Department, onAdd: (name: string, iconName: string) => void, onCancel: () => void }> = ({ department, onAdd, onCancel }) => {
    const [name, setName] = useState('');
    const [iconName, setIconName] = useState(Object.keys(ICONS)[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(name.trim()) {
            onAdd(name.trim(), iconName);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-40 flex justify-center items-center p-4" onClick={onCancel}>
            <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h3 className="font-heading text-xl mb-4">Add New Subject to {department}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded-md dark:bg-dark-subtle dark:border-gray-600" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Icon</label>
                        <select value={iconName} onChange={e => setIconName(e.target.value)} className="w-full p-2 border rounded-md dark:bg-dark-subtle dark:border-gray-600">
                            {Object.keys(ICONS).map(key => <option key={key} value={key}>{key.replace('Icon', '')}</option>)}
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-subtle">Cancel</button>
                        <button type="submit" className="bg-brand text-white font-bold px-4 py-2 rounded-lg hover:bg-brand-light">Add Subject</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AIContentAssistant: React.FC<{ onGenerate: (data: any) => void, onClose: () => void }> = ({ onGenerate, onClose }) => {
    const [topic, setTopic] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setIsLoading(true);
        setError('');
        try {
            const suggestions = await generateUnitSuggestions(topic);
            const newUnit: Partial<Unit> = {
                id: `unit-${Date.now()}`,
                title: suggestions.unitTitle || 'New AI-Generated Unit',
                videos: (suggestions.videoIdeas || []).map((title: string, i: number) => ({ id: `v-${Date.now()}-${i}`, title, url: '', duration: '00:00' })),
                notes: (suggestions.notePoints || []).map((title: string, i: number) => ({ id: `n-${Date.now()}-${i}`, title, url: '' })),
                quiz: null,
                mockTest: null,
            };
            onGenerate(newUnit);
        } catch (e: any) {
            setError(e.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h3 className="font-heading text-xl mb-4 flex items-center gap-2 text-brand dark:text-accent"><SparklesIcon/> AI Content Assistant</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Enter a topic for a new unit, and the AI will generate a title, video ideas, and note points to get you started.</p>
                <div className="space-y-4">
                    <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., Photosynthesis" className="w-full p-2 border rounded-md dark:bg-dark-subtle dark:border-gray-600" />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-subtle">Cancel</button>
                        <button onClick={handleGenerate} disabled={isLoading || !topic.trim()} className="bg-secondary text-white font-bold px-4 py-2 rounded-lg hover:opacity-90 disabled:bg-gray-400 flex items-center gap-2">
                           {isLoading ? 'Generating...' : 'Generate Content'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
};

const ContentEditor: React.FC<{ subject: Subject, onSave: (subject: Subject) => Promise<void>, onCancel: () => void }> = ({ subject, onSave, onCancel }) => {
    const [editedSubject, setEditedSubject] = useState<Subject>(() => JSON.parse(JSON.stringify(subject)));
    const [isSaving, setIsSaving] = useState(false);
    const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);

    const handleFieldChange = (path: (string | number)[], value: any) => {
        setEditedSubject(current => {
            const newSubject = JSON.parse(JSON.stringify(current));
            let obj: any = newSubject;
            for(let i = 0; i < path.length - 1; i++) {
                obj = obj[path[i]];
            }
            obj[path[path.length - 1]] = value;
            return newSubject;
        });
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        await onSave(editedSubject);
        setIsSaving(false);
    }
    
    const addUnit = () => {
        const newUnit: Unit = {
            id: `unit-${Date.now()}`,
            title: 'New Unit - Edit Title',
            videos: [],
            notes: [],
            quiz: null,
            mockTest: null,
        };
        handleFieldChange(['units'], [...editedSubject.units, newUnit]);
    };
    
    const addAiGeneratedUnit = (newUnit: Unit) => {
        handleFieldChange(['units'], [...editedSubject.units, newUnit]);
        setIsAiAssistantOpen(false);
    };

    const deleteUnit = (unitId: string) => {
        if (window.confirm('Are you sure you want to delete this unit and all its content? This action cannot be undone.')) {
            handleFieldChange(['units'], editedSubject.units.filter(u => u.id !== unitId));
        }
    };

    const addListItem = (unitIndex: number, type: 'videos' | 'notes') => {
        const newItem = {
            id: `${type.slice(0, 1)}-${Date.now()}`,
            title: 'New Item',
            url: '',
            ...(type === 'videos' ? { duration: '00:00' } : {})
        };
        const currentList = editedSubject.units[unitIndex][type] || [];
        handleFieldChange(['units', unitIndex, type], [...currentList, newItem]);
    };

    const deleteListItem = (unitIndex: number, type: 'videos' | 'notes', itemId: string) => {
        const currentList = editedSubject.units[unitIndex][type];
        handleFieldChange(['units', unitIndex, type], currentList.filter((item: Video | Note) => item.id !== itemId));
    };

    const toggleResource = (unitIndex: number, type: 'quiz' | 'mockTest') => {
        const resource = editedSubject.units[unitIndex][type];
        if (resource) {
            handleFieldChange(['units', unitIndex, type], null);
        } else {
            const newResource: Quiz = {
                id: `${type.slice(0, 1)}-${Date.now()}`,
                title: `New ${type.replace('Test', ' Test')}`,
                url: ''
            };
            handleFieldChange(['units', unitIndex, type], newResource);
        }
    };
    
    const SubjectIcon = ICONS[editedSubject.iconName] || DefaultIcon;

    return (
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg mt-6 relative">
            {isAiAssistantOpen && <AIContentAssistant onGenerate={addAiGeneratedUnit} onClose={() => setIsAiAssistantOpen(false)} />}
            <div className="flex justify-between items-start mb-6 pb-4 border-b dark:border-gray-700">
                <div>
                    <h3 className="font-heading text-2xl text-brand dark:text-accent flex items-center gap-2"><SubjectIcon/> {editedSubject.name}</h3>
                    <p className="text-sm text-gray-500">{editedSubject.department}</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={onCancel} className="text-sm font-semibold text-gray-600 dark:text-gray-300 hover:underline px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-subtle">Cancel</button>
                    <button onClick={handleSave} disabled={isSaving} className="bg-secondary hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400">
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
            
            <div className="space-y-6">
                {editedSubject.units.map((unit, uIndex) => (
                    <div key={unit.id} className="relative p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-surface shadow-sm">
                        <button onClick={() => deleteUnit(unit.id)} title="Delete Unit" className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">
                            <TrashIcon className="w-5 h-5"/>
                        </button>
                        <input type="text" value={unit.title} onChange={e => handleFieldChange(['units', uIndex, 'title'], e.target.value)} className="font-heading text-lg mb-4 w-full max-w-[calc(100%-40px)] p-2 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600" />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            
                            {['videos', 'notes'].map(type => (
                                <div key={type} className="space-y-2">
                                    <div className="flex justify-between items-center mb-1">
                                        <h4 className="font-bold text-gray-700 dark:text-gray-200 capitalize">{type}</h4>
                                        <button onClick={() => addListItem(uIndex, type as 'videos' | 'notes')} className="text-sm text-brand dark:text-accent font-semibold hover:underline">+ Add</button>
                                    </div>
                                    {(unit[type as 'videos' | 'notes'] || []).map((item: Video | Note, itemIndex: number) => (
                                        <div key={item.id} className="relative p-2 bg-gray-50 dark:bg-dark-subtle/50 rounded">
                                            <button onClick={() => deleteListItem(uIndex, type as 'videos' | 'notes', item.id)} title={`Delete ${type}`} className="absolute top-1 right-1 text-gray-400 hover:text-red-500 transition-colors p-1">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                            <input type="text" placeholder="Title" value={item.title} onChange={e => handleFieldChange(['units', uIndex, type, itemIndex, 'title'], e.target.value)} className="w-full text-sm p-1 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600 mb-1" />
                                            <input type="text" placeholder="URL" value={item.url} onChange={e => handleFieldChange(['units', uIndex, type, itemIndex, 'url'], e.target.value)} className="w-full text-sm p-1 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600" />
                                        </div>
                                    ))}
                                </div>
                            ))}

                            {['quiz', 'mockTest'].map(type => (
                               <div key={type} className="p-3 bg-gray-50 dark:bg-dark-subtle/50 rounded-lg space-y-2 flex flex-col">
                                   <div className="flex justify-between items-center">
                                       <h5 className="font-bold text-sm text-gray-600 dark:text-gray-300 capitalize">{type.replace('Test', ' Test')}</h5>
                                       <button onClick={() => toggleResource(uIndex, type as 'quiz' | 'mockTest')} className={`text-xs font-semibold ${unit[type as 'quiz' | 'mockTest'] ? 'text-red-500 hover:underline' : 'text-green-500 hover:underline'}`}>
                                           {unit[type as 'quiz' | 'mockTest'] ? 'Remove' : '+ Add'}
                                       </button>
                                   </div>
                                   <div className="flex-grow flex flex-col justify-center">
                                   {unit[type as 'quiz' | 'mockTest'] ? (
                                       <div className="space-y-2">
                                           <input type="text" placeholder="Title" value={unit[type as 'quiz' | 'mockTest']!.title} onChange={e => handleFieldChange(['units', uIndex, type, 'title'], e.target.value)} className="w-full text-sm p-2 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600" />
                                           <input type="text" placeholder="URL" value={unit[type as 'quiz' | 'mockTest']!.url} onChange={e => handleFieldChange(['units', uIndex, type, 'url'], e.target.value)} className="w-full text-sm p-2 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600" />
                                       </div>
                                   ) : <p className="text-xs text-center text-gray-500 italic">No {type.replace('Test', ' Test')} is set for this unit.</p>}
                                   </div>
                               </div>
                            ))}
                        </div>
                    </div>
                ))}
                <div className="mt-8 pt-6 border-t dark:border-gray-700 flex items-center gap-4">
                    <button onClick={addUnit} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <PlusIcon className="w-5 h-5" /> Add Unit Manually
                    </button>
                     <button onClick={() => setIsAiAssistantOpen(true)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <SparklesIcon className="w-5 h-5" /> Add Unit with AI
                    </button>
                </div>
            </div>
        </div>
    );
};

const ContentView: React.FC = () => {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
    const [addingSubjectDept, setAddingSubjectDept] = useState<Department | null>(null);

    const fetchSubjects = useCallback(async () => {
        setIsLoading(true);
        const fetchedSubjects = await api.admin.getAllSubjects();
        setSubjects(fetchedSubjects);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        if (!editingSubject) {
            fetchSubjects();
        }
    }, [fetchSubjects, editingSubject]);
    
    const handleSaveSubject = async (updatedSubject: Subject) => {
        await api.admin.updateSubject(updatedSubject);
        setEditingSubject(null);
    };

    const handleAddSubject = async (name: string, iconName: string) => {
        if (addingSubjectDept) {
            await api.admin.addSubject(addingSubjectDept, name, iconName);
            setAddingSubjectDept(null);
            fetchSubjects();
        }
    };
    
    const handleDeleteSubject = async (subjectId: string, subjectName: string) => {
        if (window.confirm(`Are you sure you want to delete the subject "${subjectName}"? This action cannot be undone.`)) {
            await api.admin.deleteSubject(subjectId);
            fetchSubjects();
        }
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-brand dark:border-accent"></div></div>;
    }

    if (editingSubject) {
        return <ContentEditor subject={editingSubject} onSave={handleSaveSubject} onCancel={() => setEditingSubject(null)} />;
    }

    return (
        <div className="space-y-8">
            {addingSubjectDept && <AddSubjectModal department={addingSubjectDept} onAdd={handleAddSubject} onCancel={() => setAddingSubjectDept(null)} />}
            {[
                { title: 'Natural Science Subjects', department: Department.Natural, subjects: subjects.filter(s => s.department === Department.Natural), icon: <ScienceIcon/> },
                { title: 'Social Science Subjects', department: Department.Social, subjects: subjects.filter(s => s.department === Department.Social), icon: <HumanitiesIcon/> }
            ].map(dept => (
                <div key={dept.title}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-heading text-2xl text-gray-800 dark:text-white flex items-center gap-2">{dept.icon} {dept.title}</h3>
                        <button onClick={() => setAddingSubjectDept(dept.department)} className="flex items-center gap-1 bg-brand hover:bg-brand-light text-white text-sm font-bold py-1 px-3 rounded-lg transition-colors">
                           <PlusIcon className="w-4 h-4" /> Add Subject
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {dept.subjects.map(subject => {
                            const IconComponent = ICONS[subject.iconName] || DefaultIcon;
                            return (
                                <div key={subject.id} className="relative group">
                                    <button onClick={() => setEditingSubject(subject)} className="w-full text-left bg-white dark:bg-dark-surface p-4 rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-transform duration-200">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-brand/10 dark:bg-accent/10 text-brand dark:text-accent rounded-full flex items-center justify-center">
                                                <IconComponent className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <h4 className="font-heading text-lg text-gray-800 dark:text-dark-text">{subject.name}</h4>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{subject.units.length} units</p>
                                            </div>
                                        </div>
                                    </button>
                                     <button onClick={() => handleDeleteSubject(subject.id, subject.name)} title="Delete Subject" className="absolute -top-2 -right-2 text-red-500 bg-white dark:bg-dark-surface p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 hover:text-red-700">
                                        <TrashIcon className="w-5 h-5"/>
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}

const SettingsView: React.FC = () => {
    const [settings, setSettings] = useState<AppSettings | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        api.admin.getAppSettings().then(setSettings);
    }, []);

    const handleSave = async () => {
        if (!settings) return;
        setIsSaving(true);
        await api.admin.updateAppSettings(settings);
        setIsSaving(false);
    };
    
    const handleFeatureToggle = (feature: keyof AppSettings['featureFlags'], value: boolean) => {
        if (!settings) return;
        setSettings({
            ...settings,
            featureFlags: { ...settings.featureFlags, [feature]: value }
        });
    };

    if (!settings) {
        return <div className="text-center p-8">Loading settings...</div>;
    }

    const featureLabels: Record<keyof AppSettings['featureFlags'], string> = {
        announcements: "Enable Global Announcements",
        progressTracking: "Enable Progress Tracking",
        bookmarks: "Enable Bookmarks",
        studentNotes: "Enable Student Notes",
        qaForum: "Enable Q&A Forums",
        resourceHub: "Enable Resource Hub",
        gamification: "Enable Gamification (Points)",
        subjectSearch: "Enable Subject Search",
        themeToggle: "Enable Manual Theme Toggle",
        quickReturn: "Enable 'Last Visited' Quick Return",
    };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Feature Flags */}
                <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg">
                    <h3 className="font-heading text-xl mb-4 text-gray-800 dark:text-white">Feature Toggles</h3>
                    <div className="space-y-3">
                        {Object.entries(featureLabels).map(([key, label]) => (
                            <div key={key} className="flex items-center justify-between p-2 rounded-md bg-gray-50 dark:bg-dark-subtle">
                                <label htmlFor={key} className="font-medium text-gray-700 dark:text-gray-300">{label}</label>
                                <button onClick={() => handleFeatureToggle(key as keyof AppSettings['featureFlags'], !settings.featureFlags[key as keyof AppSettings['featureFlags']])} id={key} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${settings.featureFlags[key as keyof AppSettings['featureFlags']] ? 'bg-brand' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                    <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${settings.featureFlags[key as keyof AppSettings['featureFlags']] ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Global Content */}
                <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-lg space-y-6">
                    <div>
                        <h3 className="font-heading text-xl mb-2 text-gray-800 dark:text-white">Global Announcement</h3>
                         <button onClick={() => setSettings({...settings, announcement: {...settings.announcement, show: !settings.announcement.show}})} className={`text-sm font-bold py-1 px-3 rounded-lg ${settings.announcement.show ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                            {settings.announcement.show ? 'Hide' : 'Show'} Announcement
                        </button>
                        <textarea 
                            value={settings.announcement.text}
                            onChange={e => setSettings({...settings, announcement: {...settings.announcement, text: e.target.value}})}
                            className="w-full mt-2 p-2 border rounded-md dark:bg-dark-subtle dark:border-gray-600"
                            rows={3}
                            placeholder="Type an announcement for all students..."
                        />
                    </div>
                     <div>
                        <h3 className="font-heading text-xl mb-2 text-gray-800 dark:text-white flex items-center gap-2"><PackageIcon/> Resource Hub</h3>
                         <div className="space-y-2">
                            {settings.resourceHub.map((item, index) => (
                                <div key={item.id} className="p-2 bg-gray-50 dark:bg-dark-subtle rounded-md">
                                    <input type="text" value={item.title} onChange={e => {
                                        const newHub = [...settings.resourceHub];
                                        newHub[index].title = e.target.value;
                                        setSettings({...settings, resourceHub: newHub });
                                    }} placeholder="Title" className="w-full text-sm p-1 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600 mb-1"/>
                                    <input type="text" value={item.url} onChange={e => {
                                        const newHub = [...settings.resourceHub];
                                        newHub[index].url = e.target.value;
                                        setSettings({...settings, resourceHub: newHub });
                                    }} placeholder="URL" className="w-full text-sm p-1 rounded border-gray-300 dark:bg-dark-subtle dark:border-gray-600"/>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex justify-end mt-6">
                <button onClick={handleSave} disabled={isSaving} className="bg-secondary hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400">
                    {isSaving ? 'Saving Settings...' : 'Save All Settings'}
                </button>
            </div>
        </div>
    );
};


export const AdminPanel: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
    const [view, setView] = useState<AdminView>('dashboard');
    
    return (
        <div className="min-h-screen bg-gray-100 dark:bg-dark-bg text-gray-800 dark:text-dark-text">
            <AdminHeader onLogout={onLogout} />
            <div className="p-4 md:p-8">
                <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                        <AdminTab title="Dashboard" icon={<DashboardIcon />} isActive={view === 'dashboard'} onClick={() => setView('dashboard')} />
                        <AdminTab title="Registration Codes" icon={<UsersIcon />} isActive={view === 'codes'} onClick={() => setView('codes')} />
                        <AdminTab title="Content Management" icon={<BookOpenIcon />} isActive={view === 'content'} onClick={() => setView('content')} />
                        <AdminTab title="Settings" icon={<SettingsIcon />} isActive={view === 'settings'} onClick={() => setView('settings')} />
                    </nav>
                </div>
                {view === 'dashboard' && <DashboardView />}
                {view === 'codes' && <CodesView />}
                {view === 'content' && <ContentView />}
                {view === 'settings' && <SettingsView />}
            </div>
        </div>
    );
};