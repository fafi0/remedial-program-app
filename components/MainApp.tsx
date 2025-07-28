import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Department, Subject, Unit, Video, Note, Quiz, AppSettings, Bookmark, UserProfile } from '../types';
import { api } from '../services/api';
import { AITutor } from './AITutor';
import { SparklesIcon, ExternalLinkIcon, ScienceIcon, HumanitiesIcon, ICONS, DefaultIcon, BookmarkIcon, CheckCircleIcon, SunIcon, MoonIcon, AwardIcon, PackageIcon, ClockIcon, SearchIcon, MessageSquareIcon, UserCircleIcon, KeyIcon, MailIcon, Edit3Icon, ChevronRightIcon, LogOutIcon, BookOpenIcon, XIcon } from '../constants';

// --- LocalStorage Hook ---
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error(error);
        }
    };
    return [storedValue, setValue];
};

// --- Secure Content Viewer ---
type ContentInfo = { url: string; title: string; type: 'video' | 'document' | 'form'; }
const ContentViewerModal: React.FC<{ contentInfo: ContentInfo | null; onClose: () => void }> = ({ contentInfo, onClose }) => {
    if (!contentInfo) return null;

    const getEmbedUrl = (url: string, type: ContentInfo['type']): string => {
        try {
            if (type === 'video' && url.includes('youtube.com/watch')) {
                const videoId = new URL(url).searchParams.get('v');
                return `https://www.youtube.com/embed/${videoId}`;
            }
            if (type === 'document' && url.includes('docs.google.com/document')) {
                return url.replace('/edit', '/preview');
            }
            if (type === 'form' && url.includes('docs.google.com/forms')) {
                return url.replace('/viewform', '/viewform?embedded=true');
            }
        } catch (e) { console.error("URL parsing failed", e); }
        return url;
    };
    
    const embedUrl = getEmbedUrl(contentInfo.url, contentInfo.type);

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-light-subtle dark:border-dark-subtle flex justify-between items-center">
                    <h3 className="font-heading text-lg text-light-copy dark:text-dark-copy">{contentInfo.title}</h3>
                    <button onClick={onClose} className="text-light-copy/70 hover:text-light-copy dark:text-dark-copy/70 dark:hover:text-dark-copy transition-colors text-3xl leading-none">&times;</button>
                </header>
                <div className="flex-1 bg-gray-200 dark:bg-black">
                    <iframe
                        src={embedUrl}
                        title={contentInfo.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
            </div>
        </div>
    );
};

// --- UI Sub-Components ---
const SubjectCard: React.FC<{ subject: Subject; onSelect: () => void; }> = ({ subject, onSelect }) => {
    const IconComponent = ICONS[subject.iconName] || DefaultIcon;
    return (
        <button onClick={onSelect} className="group bg-light-surface dark:bg-dark-surface p-4 rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex flex-col items-center text-center w-full border border-light-subtle dark:border-dark-subtle">
            <div className="w-16 h-16 mb-3 bg-brand/10 text-brand rounded-full flex items-center justify-center transition-colors duration-300 group-hover:bg-brand/20">
                <IconComponent className="w-8 h-8"/>
            </div>
            <h4 className="font-heading text-lg text-light-copy dark:text-dark-copy">{subject.name}</h4>
            <p className="text-xs text-light-copy/60 dark:text-dark-copy/60">{subject.units.length} units</p>
        </button>
    );
};

const UnitAccordion: React.FC<{ unit: Unit, onSelect: () => void, isSelected: boolean }> = ({ unit, onSelect, isSelected }) => (
    <div className="border border-light-subtle dark:border-dark-subtle rounded-lg overflow-hidden transition-shadow hover:shadow-md bg-light-surface dark:bg-dark-surface">
        <button onClick={onSelect} className={`w-full text-left p-4 flex justify-between items-center transition-colors ${isSelected ? 'bg-brand/10' : ''}`}>
            <span className="font-heading text-lg text-brand">{unit.title}</span>
            <span className={`transform transition-transform duration-300 text-brand ${isSelected ? 'rotate-180' : ''}`}>▼</span>
        </button>
    </div>
);

const ContentItemCard: React.FC<{ item: Video | Note, type: 'video' | 'note', onSelect: () => void, onBookmark: () => void, isBookmarked: boolean, onToggleProgress: () => void, isCompleted: boolean }> = ({ item, type, onSelect, onBookmark, isBookmarked, onToggleProgress, isCompleted }) => (
    <div className="p-3 bg-light-bg dark:bg-dark-subtle rounded-lg group flex items-center gap-3">
        <button onClick={onToggleProgress} title={isCompleted ? "Mark as Incomplete" : "Mark as Complete"}>
            <CheckCircleIcon className={`w-6 h-6 transition-colors ${isCompleted ? 'text-accent' : 'text-light-subtle dark:text-dark-subtle/50'}`}/>
        </button>
        <div onClick={onSelect} className="flex-grow cursor-pointer">
            <h5 className="font-semibold text-light-copy dark:text-dark-copy group-hover:text-brand transition-colors">{item.title}</h5>
            {type === 'video' && <p className="text-sm text-light-copy/60 dark:text-dark-copy/60">{(item as Video).duration}</p>}
        </div>
        <button onClick={onBookmark} className="text-light-copy/50 hover:text-secondary p-2" title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}>
            <BookmarkIcon className="w-5 h-5" solid={isBookmarked} />
        </button>
    </div>
);


const ResourceLink: React.FC<{ resource: Quiz, type: 'Quiz' | 'Mock Test', onSelect: () => void }> = ({ resource, type, onSelect }) => (
  <div className="p-6 text-center">
    <h4 className="text-lg font-heading mb-4 text-light-copy dark:text-dark-copy">{resource.title}</h4>
    <button onClick={onSelect} className="inline-flex items-center justify-center gap-2 bg-secondary hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
      Start {type} <ExternalLinkIcon />
    </button>
  </div>
);

const NoResource: React.FC<{ message: string }> = ({ message }) => (
    <div className="p-6 text-center text-light-copy/60 dark:text-dark-copy/60">{message}</div>
);

// --- New Feature Components ---
const GlobalAnnouncement: React.FC<{ text: string, onClose: () => void }> = ({ text, onClose }) => (
    <div className="bg-brand text-white p-3 text-center relative rounded-md shadow-lg">
        <p className="font-semibold text-sm">{text}</p>
        <button onClick={onClose} className="absolute top-1/2 -translate-y-1/2 right-3 text-white/70 hover:text-white font-bold text-xl">&times;</button>
    </div>
);

// Main Component Logic
type ViewState = 'subjects' | 'units';

export const MainApp: React.FC<{ userProfile: UserProfile; onLogout: () => void; onUpdateProfile: (newProfile: UserProfile) => void; }> = ({ userProfile, onLogout, onUpdateProfile }) => {
    const [view, setView] = useState<ViewState>('subjects');
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
    const [activeTab, setActiveTab] = useState<'videos' | 'notes' | 'quiz' | 'mock' | 'qa' | 'mynotes'>('videos');
    const [isLoading, setIsLoading] = useState(true);
    const [isTutorOpen, setIsTutorOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    const [settings, setSettings] = useState<AppSettings | null>(null);
    const [viewingContent, setViewingContent] = useState<ContentInfo | null>(null);
    
    // Student data hooks
    const [completedItems, setCompletedItems] = useLocalStorage<string[]>('rempro_progress', []);
    const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>('rempro_bookmarks', []);
    const [gamePoints, setGamePoints] = useLocalStorage<number>('rempro_points', 0);
    const [studentNotes, setStudentNotes] = useLocalStorage<{ [unitId: string]: string }>('rempro_studentNotes', {});
    const [lastVisited, setLastVisited] = useLocalStorage<{ subjectId: string, subjectName: string, unitId: string } | null>('rempro_lastVisited', null);
    
    useEffect(() => {
        api.getAppSettings().then(setSettings);
        
        const loadSubjects = async () => {
            setIsLoading(true);
            const fetchedSubjects = await api.getSubjectsByDepartment(userProfile.department);
            setSubjects(fetchedSubjects);
            setIsLoading(false);
        }
        loadSubjects();
    }, [userProfile.department]);

    const handleSelectSubject = (subject: Subject) => {
        setSelectedSubject(subject);
        setSelectedUnit(null);
        setActiveTab('videos');
        setView('units');
    };
    
    const handleSelectUnit = (unit: Unit) => {
        const newSelectedUnit = unit.id === selectedUnit?.id ? null : unit;
        setSelectedUnit(newSelectedUnit);
        if (newSelectedUnit && selectedSubject) {
            setLastVisited({ subjectId: selectedSubject.id, subjectName: selectedSubject.name, unitId: newSelectedUnit.id });
        }
    };

    const handleQuickReturn = () => {
        if (!lastVisited) return;
        const subject = subjects.find(s => s.id === lastVisited.subjectId);
        if(subject) {
            const unit = subject.units.find(u => u.id === lastVisited.unitId);
            if (unit) {
                setSelectedSubject(subject);
                setSelectedUnit(unit);
                setView('units');
            }
        }
    };

    const toggleProgress = (itemId: string) => {
        const isCompleted = completedItems.includes(itemId);
        let newPoints = gamePoints;
        if (isCompleted) {
            setCompletedItems(completedItems.filter(id => id !== itemId));
            newPoints -= 5;
        } else {
            setCompletedItems([...completedItems, itemId]);
            newPoints += 10;
        }
        setGamePoints(Math.max(0, newPoints));
    };

    const toggleBookmark = (item: Video | Note, type: 'video' | 'note') => {
        if (!selectedSubject || !selectedUnit) return;
        const bookmarkId = `${selectedUnit.id}-${item.id}`;
        const existing = bookmarks.find(b => b.itemId === bookmarkId);
        if (existing) {
            setBookmarks(bookmarks.filter(b => b.itemId !== bookmarkId));
        } else {
            const newBookmark: Bookmark = {
                subjectId: selectedSubject.id, subjectName: selectedSubject.name,
                unitId: selectedUnit.id, unitTitle: selectedUnit.title,
                itemId: bookmarkId, itemTitle: item.title, type
            };
            setBookmarks([...bookmarks, newBookmark]);
        }
    };
    
    const backToSubjects = () => {
        setView('subjects');
        setSelectedSubject(null);
        setSelectedUnit(null);
    };

    const renderContent = () => {
        if (isLoading || !settings) return <div className="flex justify-center items-center h-64"><div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand"></div></div>;

        switch (view) {
            case 'subjects':
                return (
                    <>
                        <div className="mb-8">
                            <h2 className="font-heading text-4xl font-bold text-light-copy dark:text-dark-copy">Welcome, {userProfile.name.split(' ')[0]}!</h2>
                            <p className="text-lg text-light-copy/70 dark:text-dark-copy/70">Select a subject from your {userProfile.department} stream.</p>
                        </div>
                        
                        {settings.featureFlags.quickReturn && lastVisited && subjects.some(s => s.id === lastVisited.subjectId) && (
                            <div className="mb-6">
                                <button onClick={handleQuickReturn} className="flex items-center gap-2 bg-brand/10 hover:bg-brand/20 text-brand font-semibold px-4 py-2 rounded-lg transition">
                                    <ClockIcon className="w-5 h-5"/>
                                    <span>Quick return to: {lastVisited.subjectName}</span>
                                </button>
                            </div>
                        )}
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {subjects.map((s, index) => (
                                <div key={s.id} className="animate-fade-in" style={{ animationDelay: `${index * 75}ms`}}>
                                    <SubjectCard subject={s} onSelect={() => handleSelectSubject(s)} />
                                </div>
                            ))}
                        </div>
                    </>
                );
            case 'units':
                return (
                     <>
                        <button onClick={backToSubjects} className="mb-6 text-brand font-semibold hover:underline">‹ Back to Subjects</button>
                        <h2 className="font-heading text-3xl mb-6 text-light-copy dark:text-dark-copy">{selectedSubject?.name}</h2>
                        <div className="space-y-4">
                            {selectedSubject?.units.length ? selectedSubject.units.map(u => 
                                <div key={u.id}>
                                    <UnitAccordion unit={u} onSelect={() => handleSelectUnit(u)} isSelected={selectedUnit?.id === u.id} />
                                    {selectedUnit?.id === u.id && (
                                        <div className="p-4 bg-light-surface dark:bg-dark-surface border border-t-0 border-light-subtle dark:border-dark-subtle rounded-b-lg">
                                            <div className="border-b border-light-subtle dark:border-dark-subtle mb-4">
                                                <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
                                                    <button onClick={() => setActiveTab('videos')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'videos' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>Videos ({selectedUnit.videos.length})</button>
                                                    <button onClick={() => setActiveTab('notes')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'notes' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>Notes ({selectedUnit.notes.length})</button>
                                                    <button onClick={() => setActiveTab('quiz')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'quiz' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>Quiz</button>
                                                    <button onClick={() => setActiveTab('mock')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'mock' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>Mock Test</button>
                                                    {settings.featureFlags.qaForum && <button onClick={() => setActiveTab('qa')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'qa' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>Q&A</button>}
                                                    {settings.featureFlags.studentNotes && <button onClick={() => setActiveTab('mynotes')} className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'mynotes' ? 'border-brand text-brand' : 'border-transparent text-light-copy/60 hover:text-light-copy/90 hover:border-light-subtle'}`}>My Notes</button>}
                                                </nav>
                                            </div>
                                            <div className="space-y-3">
                                              {activeTab === 'videos' && (selectedUnit.videos.length > 0 ? selectedUnit.videos.map(v => <ContentItemCard key={v.id} item={v} type="video" onSelect={() => setViewingContent({ url: v.url, title: v.title, type: 'video' })} onBookmark={() => toggleBookmark(v, 'video')} isBookmarked={bookmarks.some(b => b.itemId === `${selectedUnit.id}-${v.id}`)} onToggleProgress={() => toggleProgress(v.id)} isCompleted={completedItems.includes(v.id)}/>) : <NoResource message="No videos available for this unit yet." />)}
                                              {activeTab === 'notes' && (selectedUnit.notes.length > 0 ? selectedUnit.notes.map(n => <ContentItemCard key={n.id} item={n} type="note" onSelect={() => setViewingContent({ url: n.url, title: n.title, type: 'document' })} onBookmark={() => toggleBookmark(n, 'note')} isBookmarked={bookmarks.some(b => b.itemId === `${selectedUnit.id}-${n.id}`)} onToggleProgress={() => toggleProgress(n.id)} isCompleted={completedItems.includes(n.id)}/>) : <NoResource message="No notes available for this unit yet." />)}
                                              {activeTab === 'quiz' && (selectedUnit.quiz ? <ResourceLink resource={selectedUnit.quiz} type="Quiz" onSelect={() => setViewingContent({ url: selectedUnit.quiz!.url, title: selectedUnit.quiz!.title, type: 'form' })} /> : <NoResource message="No quiz available for this unit yet." />)}
                                              {activeTab === 'mock' && (selectedUnit.mockTest ? <ResourceLink resource={selectedUnit.mockTest} type="Mock Test" onSelect={() => setViewingContent({ url: selectedUnit.mockTest!.url, title: selectedUnit.mockTest!.title, type: 'form' })} /> : <NoResource message="No mock test available for this unit yet." />)}
                                              {activeTab === 'mynotes' && <textarea className="w-full h-48 p-2 border rounded-md bg-light-bg dark:bg-dark-subtle border-light-subtle dark:border-dark-subtle" placeholder="Write your notes for this unit here..." value={studentNotes[selectedUnit.id] || ''} onChange={(e) => setStudentNotes({...studentNotes, [selectedUnit.id]: e.target.value})} />}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : <p className="text-center text-light-copy/60 dark:text-dark-copy/60 py-8">No units available for this subject yet.</p>}
                        </div>
                    </>
                );
            default:
                return null;
        }
    };
    
    // --- New Sidebar Component ---
    const Sidebar: React.FC = () => {
        const [isEditingProfile, setIsEditingProfile] = useState(false);

        return <>
            <div className={`fixed inset-0 bg-black/60 z-40 transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)}></div>
            <aside className={`fixed top-0 right-0 h-full w-full max-w-sm bg-light-bg dark:bg-dark-bg z-50 shadow-2xl transform transition-transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                 <div className="flex flex-col h-full">
                     <header className="p-4 border-b border-light-subtle dark:border-dark-subtle flex justify-between items-center">
                        <h2 className="font-heading text-xl text-light-copy dark:text-dark-copy">Menu</h2>
                        <button onClick={() => setIsSidebarOpen(false)} className="p-1 rounded-full hover:bg-light-subtle dark:hover:bg-dark-subtle">
                            <XIcon className="w-6 h-6"/>
                        </button>
                    </header>
                    <div className="flex-grow p-4 space-y-6 overflow-y-auto">
                        {/* Profile Section */}
                        <div className="bg-light-surface dark:bg-dark-surface p-4 rounded-lg border border-light-subtle dark:border-dark-subtle">
                           <div className="flex justify-between items-center">
                             <div className="flex items-center gap-3">
                                <UserCircleIcon className="w-10 h-10 text-brand" />
                                <div>
                                    <h3 className="font-bold text-lg text-light-copy dark:text-dark-copy">{userProfile.name}</h3>
                                    <p className="text-sm text-light-copy/70 dark:text-dark-copy/70">{userProfile.email || 'No email set'}</p>
                                </div>
                             </div>
                              <button onClick={() => setIsEditingProfile(true)} className="p-2 rounded-full hover:bg-light-subtle dark:hover:bg-dark-subtle">
                                <Edit3Icon className="w-5 h-5"/>
                             </button>
                           </div>
                           <div className="mt-4 space-y-2 text-sm text-light-copy/80 dark:text-dark-copy/80">
                               <p className="flex items-center gap-2"><KeyIcon className="w-4 h-4"/> {userProfile.registrationCode}</p>
                               <p className="flex items-center gap-2"><ScienceIcon className="w-4 h-4"/> {userProfile.department}</p>
                               {settings?.featureFlags.gamification && <p className="flex items-center gap-2 font-bold text-secondary"><AwardIcon className="w-4 h-4" /> {gamePoints} Points</p>}
                           </div>
                        </div>

                        {/* Bookmarks Section */}
                        {settings?.featureFlags.bookmarks && (
                            <div>
                                <h3 className="font-semibold mb-2 flex items-center gap-2"><BookmarkIcon className="w-5 h-5"/> Bookmarks</h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                    {bookmarks.length > 0 ? bookmarks.map(b => (
                                         <div key={b.itemId} className="bg-light-surface dark:bg-dark-surface p-2 rounded-md text-sm cursor-pointer hover:bg-light-subtle dark:hover:bg-dark-subtle">
                                            <p className="font-semibold">{b.itemTitle}</p>
                                            <p className="text-xs text-light-copy/60 dark:text-dark-copy/60">{b.subjectName} &gt; {b.unitTitle}</p>
                                        </div>
                                    )) : <p className="text-sm text-center text-light-copy/60 dark:text-dark-copy/60 p-4">No bookmarks yet.</p>}
                                </div>
                            </div>
                        )}
                         
                    </div>
                     <footer className="p-4 border-t border-light-subtle dark:border-dark-subtle space-y-4">
                        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-red-500 font-bold py-2 px-4 rounded-lg hover:bg-red-500/10 transition-colors">
                            <LogOutIcon className="w-5 h-5"/> Logout
                        </button>
                    </footer>
                 </div>
            </aside>
            {isEditingProfile && <ProfileEditModal onClose={() => setIsEditingProfile(false)} profile={userProfile} onSave={onUpdateProfile} />}
        </>
    }

    const ProfileEditModal: React.FC<{onClose: () => void; profile: UserProfile; onSave: (newProfile: UserProfile) => void;}> = ({ onClose, profile, onSave }) => {
        const [name, setName] = useState(profile.name);
        const [email, setEmail] = useState(profile.email || '');

        const handleSave = () => {
            onSave({ ...profile, name, email });
            onClose();
        };

        return (
             <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
                <div className="bg-light-surface dark:bg-dark-surface rounded-xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
                    <h3 className="font-heading text-lg mb-4">Edit Profile</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm">Full Name</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 mt-1 border rounded-md bg-light-bg dark:bg-dark-subtle border-light-subtle dark:border-dark-subtle" />
                        </div>
                         <div>
                            <label className="text-sm">Email Address</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 mt-1 border rounded-md bg-light-bg dark:bg-dark-subtle border-light-subtle dark:border-dark-subtle" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={onClose} className="px-4 py-2 rounded-lg hover:bg-light-subtle dark:hover:bg-dark-subtle">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-brand text-white font-semibold">Save</button>
                    </div>
                </div>
             </div>
        )
    }

    return (
        <div className="min-h-screen text-light-copy dark:text-dark-copy transition-colors duration-300">
            <ContentViewerModal contentInfo={viewingContent} onClose={() => setViewingContent(null)} />
            <header className="p-4 flex justify-between items-center bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-sm sticky top-0 z-20 border-b border-light-subtle dark:border-dark-subtle">
                <h1 className="font-heading text-2xl text-brand">RemPro</h1>
                <button onClick={() => setIsSidebarOpen(true)} className="p-1 rounded-full text-light-copy dark:text-dark-copy hover:bg-light-subtle dark:hover:bg-dark-subtle">
                    <UserCircleIcon className="w-8 h-8"/>
                </button>
            </header>
            
            <Sidebar/>
            
            <main className="p-4 md:p-8">
              {settings?.announcement.show && settings?.featureFlags.announcements && (
                <div className="mb-6">
                    <GlobalAnnouncement text={settings.announcement.text} onClose={() => setSettings({...settings, announcement: {...settings.announcement, show: false}})} />
                </div>
              )}
                {renderContent()}
            </main>
            <button onClick={() => setIsTutorOpen(true)} aria-label="Open AI Tutor" className="fixed bottom-6 right-6 bg-gradient-to-br from-brand to-secondary text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 hover:brightness-110 transition-all duration-300 group">
                <SparklesIcon className="w-8 h-8 group-hover:animate-pulse" />
            </button>
            <AITutor isOpen={isTutorOpen} onClose={() => setIsTutorOpen(false)} />
        </div>
    );
};