import React, { useState } from 'react';
import { api } from '../services/api';
import { Department, UserProfile } from '../types';

interface RegistrationScreenProps {
  onRegister: (profileData: { code: string, deviceId: string, name: string, department: Department, isAdmin?: boolean }) => void;
}

// A simple function to generate a pseudo-unique ID for the browser
const getDeviceId = () => {
  let deviceId = localStorage.getItem('rempro_device_id');
  if (!deviceId) {
    deviceId = `web-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    localStorage.setItem('rempro_device_id', deviceId);
  }
  return deviceId;
};

export const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ onRegister }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!code.trim() || !name.trim()) {
      setError('Please enter your full name and registration code.');
      return;
    }
    setIsLoading(true);
    const deviceId = getDeviceId();
    try {
      const result = await api.validateRegistrationCode(code, deviceId);
      if (result.success) {
        onRegister({
          code,
          deviceId,
          name,
          department: result.department!,
          isAdmin: result.isAdmin
        });
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-light-bg dark:bg-dark-bg p-4">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-xl p-8 border border-light-subtle dark:border-dark-subtle">
          <div className="text-center mb-8">
            <h1 className="font-heading text-3xl font-bold text-brand dark:text-white">Welcome to RemPro</h1>
            <p className="text-light-copy/70 dark:text-dark-copy/70 mt-2">Enter your details to begin.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div>
              <label htmlFor="full-name" className="text-sm font-medium text-light-copy dark:text-dark-copy">Full Name</label>
              <input
                id="full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Abebe Kebede"
                className="mt-1 block w-full px-4 py-3 bg-light-bg dark:bg-dark-subtle border border-light-subtle dark:border-dark-subtle rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-brand dark:focus:ring-secondary"
                required
              />
            </div>
            <div>
              <label htmlFor="reg-code" className="text-sm font-medium text-light-copy dark:text-dark-copy">Registration Code</label>
              <input
                id="reg-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g., REM-2024-NAT1"
                className="mt-1 block w-full px-4 py-3 bg-light-bg dark:bg-dark-subtle border border-light-subtle dark:border-dark-subtle rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-brand dark:focus:ring-secondary text-center text-lg tracking-wider"
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-brand hover:bg-brand-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand dark:focus:ring-offset-dark-bg disabled:bg-gray-400 dark:disabled:bg-gray-600 transition-all duration-300 ease-in-out"
              >
                {isLoading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : 'Unlock Content'}
              </button>
            </div>
          </form>
        </div>
        <p className="text-center text-xs text-light-copy/60 dark:text-dark-copy/60 mt-6">
          Registration codes are provided by your administrator. Each code is valid for one device only.
        </p>
      </div>
    </div>
  );
};