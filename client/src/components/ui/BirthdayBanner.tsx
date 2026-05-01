import React, { useEffect, useMemo, useState } from 'react';
import { Cake, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../../lib/api';
import { AvatarComponent } from '../ui/Avatar';

interface BirthdayUser {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    avatar: string;
    department: string;
}

export const BirthdayBanner: React.FC = () => {
    const [birthdayUsers, setBirthdayUsers] = useState<BirthdayUser[]>([]);
    const [isVisible, setIsVisible] = useState(true);

    const confetti = useMemo(() => (
        Array.from({ length: 20 }, (_, i) => {
            const seed = (i + 1) * 37;
            return {
                left: (seed * 17) % 100,
                x: ((seed * 29) % 100) - 50,
                duration: 3 + ((seed * 13) % 20) / 10,
            };
        })
    ), []);

    async function fetchBirthdays() {
        try {
            const response = await apiClient.get('/users/birthdays/today');
            setBirthdayUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch birthdays:', error);
        }
    }

    useEffect(() => {
        fetchBirthdays();
    }, []);

    if (birthdayUsers.length === 0 || !isVisible) {
        return null;
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                className="relative mb-6 overflow-hidden"
            >
                {/* Colorful Gradient Background */}
                <div className="relative bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-2xl p-6 shadow-2xl">
                    {/* Animated Background Pattern */}
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 animate-pulse"></div>
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    'repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,.05) 20px, rgba(255,255,255,.05) 40px)',
                            }}
                        ></div>
                    </div>

                    {/* Confetti Animation */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        {confetti.map((piece, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-3 h-3 rounded-full"
                                style={{
                                    left: `${piece.left}%`,
                                    top: -20,
                                    backgroundColor: ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf', '#ff8c94'][
                                        i % 5
                                    ],
                                }}
                                animate={{
                                    y: [0, 600],
                                    x: [0, piece.x],
                                    rotate: [0, 360],
                                    opacity: [1, 0],
                                }}
                                transition={{
                                    duration: piece.duration,
                                    repeat: Infinity,
                                    delay: i * 0.1,
                                }}
                            />
                        ))}
                    </div>

                    {/* Content */}
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-6 flex-1">
                            {/* Birthday Icon */}
                            <div className="flex-shrink-0">
                                <motion.div
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        rotate: [0, 10, -10, 0],
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                    }}
                                    className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center"
                                >
                                    <Cake size={32} className="text-white" />
                                </motion.div>
                            </div>

                            {/* Birthday Messages */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="text-yellow-300" size={24} />
                                    <h3 className="text-2xl font-bold text-white">
                                        🎉 Birthday Celebration! 🎉
                                    </h3>
                                </div>
                                <div className="space-y-2">
                                    {birthdayUsers.map((user) => (
                                        <div key={user.id} className="flex items-center gap-3">
                                            <AvatarComponent
                                                src={user.avatar}
                                                fallback={user.firstName[0]}
                                                size="sm"
                                                className="ring-2 ring-white/50"
                                            />
                                            <p className="text-white text-lg">
                                                Happy Birthday to{' '}
                                                <span className="font-bold">
                                                    {user.firstName} {user.lastName}
                                                </span>{' '}
                                                from {user.department}! 🎂
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Close Button */}
                        <button
                            onClick={() => setIsVisible(false)}
                            className="flex-shrink-0 w-8 h-8 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                        >
                            <X className="text-white" size={18} />
                        </button>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};
