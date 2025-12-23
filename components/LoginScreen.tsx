import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { MOCK_USERS } from '../constants';

interface Props {
  onLogin: (user: User) => void;
}

const LoginScreen: React.FC<Props> = ({ onLogin }) => {
  const [step, setStep] = useState<'method' | 'phone' | 'otp'>('method');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Mock Login Handler
  const handleMockLogin = (type: 'google' | 'otp') => {
    setIsLoading(true);
    
    // Simulate API Call
    setTimeout(() => {
      // In a real app, this data comes from Firebase Auth result
      // We'll pick a random mock user to simulate a successful login
      const mockUser = MOCK_USERS[0]; 
      onLogin(mockUser);
      setIsLoading(false);
    }, 1500);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if(phoneNumber.length < 5) return;
    setIsLoading(true);
    setTimeout(() => {
      setStep('otp');
      setIsLoading(false);
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if(otp.length !== 6) return;
    handleMockLogin('otp');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        {/* Logo / Branding */}
        <div className="mb-8">
          <div className="w-16 h-16 bg-wa-teal rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-500 mt-2">Sign in to access your chats</p>
        </div>

        {/* METHOD SELECTION */}
        {step === 'method' && (
          <div className="space-y-4">
            <button 
              onClick={() => setStep('phone')}
              className="w-full flex items-center justify-center py-3 px-4 bg-wa-teal text-white rounded-lg hover:bg-teal-700 transition font-medium"
            >
              Sign in with Phone
            </button>
            
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <button 
              onClick={() => handleMockLogin('google')}
              className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium text-gray-700"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
          </div>
        )}

        {/* PHONE INPUT */}
        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
              <input 
                type="tel" 
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wa-teal focus:outline-none"
                placeholder="+1 (555) 000-0000"
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-3 bg-wa-teal text-white rounded-lg hover:bg-teal-700 transition font-medium disabled:opacity-50"
            >
              {isLoading ? 'Sending Code...' : 'Send OTP'}
            </button>
            <button type="button" onClick={() => setStep('method')} className="text-sm text-gray-500 hover:underline">
              Go back
            </button>
          </form>
        )}

        {/* OTP INPUT */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700 mb-1">Enter Code</label>
              <input 
                type="text" 
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wa-teal focus:outline-none tracking-widest text-center text-xl"
                placeholder="123456"
                maxLength={6}
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-3 bg-wa-teal text-white rounded-lg hover:bg-teal-700 transition font-medium disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify & Login'}
            </button>
            <button type="button" onClick={() => setStep('phone')} className="text-sm text-gray-500 hover:underline">
              Change Number
            </button>
          </form>
        )}
      </div>
      <p className="mt-8 text-xs text-gray-400">
        Secured by Firebase Auth & Google Identity
      </p>
    </div>
  );
};

export default LoginScreen;