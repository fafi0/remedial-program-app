import React, { useState, useEffect, useCallback } from 'react';
import { RegistrationScreen } from './components/RegistrationScreen';
import { MainApp } from './components/MainApp';
import { AdminPanel } from './components/AdminPanel';
import { Department, UserProfile } from './types';

// Custom hook for localStorage state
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


const App: React.FC = () => {
    const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>('rempro_user_profile', null);
    const [isAdmin, setIsAdmin] = useLocalStorage('rempro_is_admin', false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Initial loading is just to prevent flicker, main state is handled by the hook
        setIsLoading(false);
    }, []);
    
    // Set up dark mode based on system preference or saved user preference
    useEffect(() => {
        const applyTheme = () => {
            const savedTheme = localStorage.getItem('rempro_theme');
            if (savedTheme) {
                document.documentElement.classList.toggle('dark', savedTheme === 'dark');
            } else {
                const darkModeMatcher = window.matchMedia('(prefers-color-scheme: dark)');
                document.documentElement.classList.toggle('dark', darkModeMatcher.matches);
            }
        };

        applyTheme();
        
        const darkModeMatcher = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
            if (!localStorage.getItem('rempro_theme')) {
                applyTheme();
            }
        };

        darkModeMatcher.addEventListener('change', handleChange);
        window.addEventListener('storage', (e) => {
            if (e.key === 'rempro_theme') {
                applyTheme();
            }
        });
        
        return () => {
            darkModeMatcher.removeEventListener('change', handleChange);
            window.removeEventListener('storage', (e) => {
                 if (e.key === 'rempro_theme') applyTheme();
            });
        };
    }, []);

    const handleRegister = useCallback((profileData: { code: string, deviceId: string, name: string, department: Department, isAdmin?: boolean }) => {
        if (profileData.isAdmin) {
            localStorage.setItem('rempro_device_id', profileData.deviceId);
            setIsAdmin(true);
        } else {
            localStorage.setItem('rempro_device_id', profileData.deviceId);
            const newProfile: UserProfile = {
                name: profileData.name,
                email: null,
                registrationCode: profileData.code,
                department: profileData.department
            };
            setUserProfile(newProfile);
        }
    }, [setIsAdmin, setUserProfile]);
    
    const handleLogout = useCallback(() => {
        // We keep the device_id to identify the browser, but clear access
        localStorage.removeItem('rempro_progress');
        localStorage.removeItem('rempro_bookmarks');
        localStorage.removeItem('rempro_points');
        localStorage.removeItem('rempro_studentNotes');
        localStorage.removeItem('rempro_lastVisited');
        setUserProfile(null);
        setIsAdmin(false);
    }, [setIsAdmin, setUserProfile]);

    const handleUpdateProfile = useCallback((newProfile: UserProfile) => {
        setUserProfile(newProfile);
    }, [setUserProfile]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-light-bg dark:bg-dark-bg">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand"></div>
            </div>
        );
    }
    
    if (isAdmin) {
        return <AdminPanel onLogout={handleLogout} />;
    }

    return userProfile ? <MainApp userProfile={userProfile} onLogout={handleLogout} onUpdateProfile={handleUpdateProfile} /> : <RegistrationScreen onRegister={handleRegister} />;
};

export default App;