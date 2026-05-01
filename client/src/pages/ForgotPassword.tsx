import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export const ForgotPassword: React.FC = () => {
    const [username, setUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { resetPassword } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            await resetPassword(username, newPassword);
            navigate('/login');
        } catch (error) {
            console.error('Password reset failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-8">
            <div className="w-full max-w-6xl h-[600px] flex rounded-3xl overflow-hidden shadow-2xl">

                {/* Left Side - Gradient */}
                <div className="w-1/2 relative overflow-hidden bg-gradient-to-br from-purple-900 via-pink-600 to-blue-600 p-12 flex flex-col justify-between">
                    <div className="absolute inset-0 opacity-60">
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 animate-pulse"></div>
                        <div className="absolute inset-0" style={{
                            background: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.05) 35px, rgba(255,255,255,.05) 70px)',
                        }}></div>
                    </div>

                    <div className="relative z-10">
                        <p className="text-white/60 text-xs uppercase tracking-widest mb-4">A Wise Quote</p>
                    </div>

                    <div className="relative z-10">
                        <h1 className="text-white text-6xl font-serif leading-tight mb-4">
                            Reset Your<br />
                            Password
                        </h1>
                        <p className="text-white/80 text-sm max-w-md">
                            Enter your username and new password to reset your account access.
                        </p>
                    </div>
                </div>

                {/* Right Side - Reset Form */}
                <div className="w-1/2 bg-white p-12 flex flex-col justify-center">
                    <button
                        onClick={() => navigate('/login')}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8"
                    >
                        <ArrowLeft size={16} />
                        Back to Login
                    </button>

                    <div className="mb-8">
                        <h2 className="text-4xl font-serif mb-2">Forgot Password</h2>
                        <p className="text-gray-600 text-sm">
                            Enter your username and create a new password
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium mb-2">Username</label>
                            <Input
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="w-full bg-gray-50 border-gray-200"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">New Password</label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="w-full bg-gray-50 border-gray-200 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Confirm Password</label>
                            <Input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="w-full bg-gray-50 border-gray-200"
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="default"
                            className="w-full bg-black text-white hover:bg-gray-800 h-12"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Resetting...' : 'Reset Password'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
