import React, { useState, useEffect } from 'react';
import { AvatarComponent } from '../ui/Avatar';
import apiClient from '../../lib/api';
import { Briefcase, Calendar, Award } from 'lucide-react';

interface EmployeeTooltipProps {
    userId: string;
    children: React.ReactElement;
}

interface UserDetails {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department: string;
    avatar: string;
    yearsOfExperience?: number;
    dateOfJoining?: string;
    status?: 'online' | 'offline' | 'away';
}

export const EmployeeTooltip: React.FC<EmployeeTooltipProps> = ({ userId, children }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isVisible && !userDetails) {
            fetchUserDetails();
        }
    }, [isVisible]);

    const fetchUserDetails = async () => {
        setIsLoading(true);
        try {
            const response = await apiClient.get(`/users/${userId}`);
            setUserDetails(response.data);
        } catch (error) {
            console.error('Failed to fetch user details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className="relative inline-block"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            {isVisible && (
                <div className="absolute z-[9999] bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-4 bg-card border border-border rounded-lg shadow-lg">
                    {isLoading ? (
                        <div className="text-center text-sm text-muted-foreground">Loading...</div>
                    ) : userDetails ? (
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <AvatarComponent
                                        src={userDetails.avatar}
                                        fallback={userDetails.firstName[0]}
                                        size="default"
                                    />
                                    {/* Online Status Indicator */}
                                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${userDetails.status === 'online' ? 'bg-green-500' :
                                        userDetails.status === 'away' ? 'bg-yellow-500' :
                                            'bg-gray-400'
                                        }`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-foreground text-sm truncate">
                                        {userDetails.firstName} {userDetails.lastName}
                                    </h4>
                                    <p className="text-xs text-muted-foreground truncate">{userDetails.email}</p>
                                    <p className="text-xs text-muted-foreground capitalize">
                                        {userDetails.status || 'offline'}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs">
                                    <Briefcase size={12} className="text-muted-foreground flex-shrink-0" />
                                    <span className="text-foreground">{userDetails.role}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                    <Briefcase size={12} className="text-muted-foreground flex-shrink-0" />
                                    <span className="text-foreground">{userDetails.department}</span>
                                </div>
                                {userDetails.yearsOfExperience !== undefined && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <Award size={12} className="text-muted-foreground flex-shrink-0" />
                                        <span className="text-foreground">{userDetails.yearsOfExperience} years experience</span>
                                    </div>
                                )}
                                {userDetails.dateOfJoining && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <Calendar size={12} className="text-muted-foreground flex-shrink-0" />
                                        <span className="text-foreground">
                                            Joined {new Date(userDetails.dateOfJoining).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-border" />
                </div>
            )}
        </div>
    );
};
