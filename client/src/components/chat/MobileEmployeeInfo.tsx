import React, { useState, useEffect } from 'react';
import {
    ArrowLeft,
    BellOff,
    FolderInput,
    Search,
    MoreHorizontal,
    FileText,
    Sheet,
    Plus
} from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import apiClient from '../../lib/api';

interface SharedFile {
    id: string;
    name: string;
    type: string;
    size: number;
    modifiedAt: string;
    modifiedBy: string;
}

interface UserInfo {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
    department?: string;
    position?: string;
    phone?: string;
    isOnline?: boolean;
}

interface MobileEmployeeInfoProps {
    userId: string;
    conversationId?: string;
    onClose: () => void;
}

export const MobileEmployeeInfo: React.FC<MobileEmployeeInfoProps> = ({
    userId,
    conversationId,
    onClose
}) => {
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [sharedFiles, setSharedFiles] = useState<SharedFile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [userId, conversationId]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch user info
            const userResponse = await apiClient.get(`/users/${userId}`);
            setUserInfo(userResponse.data);

            // Fetch shared files if conversation exists
            if (conversationId) {
                try {
                    const filesResponse = await apiClient.get(`/chat/conversations/${conversationId}/files`);
                    setSharedFiles(filesResponse.data || []);
                } catch {
                    // Files API may not exist, that's okay
                    setSharedFiles([]);
                }
            }
        } catch (error) {
            console.error('Failed to fetch user info:', error);
        } finally {
            setLoading(false);
        }
    };

    const getFileIcon = (type: string) => {
        if (type.includes('word') || type.includes('doc')) {
            return <FileText size={24} className="text-blue-500" />;
        }
        if (type.includes('excel') || type.includes('sheet') || type.includes('xlsx')) {
            return <Sheet size={24} className="text-green-500" />;
        }
        return <FileText size={24} className="text-muted-foreground" />;
    };


    if (loading) {
        return (
            <div className="fixed inset-0 bg-background z-[100] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-background z-[100] flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <header className="flex items-center px-4 h-14 shrink-0">
                <button onClick={onClose} className="p-2 -ml-2">
                    <ArrowLeft size={24} />
                </button>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                {/* Profile Section */}
                <div className="flex flex-col items-center py-6">
                    <AvatarComponent
                        src={userInfo?.avatar || ''}
                        fallback={`${userInfo?.firstName?.[0] || ''}${userInfo?.lastName?.[0] || ''}`}
                        className="w-24 h-24 mb-4"
                    />
                    <h2 className="text-xl font-semibold">
                        {userInfo?.firstName} {userInfo?.lastName}
                    </h2>
                    <div className="flex items-center gap-4 mt-2">
                        <button className="text-primary text-sm">View profile</button>
                        <span className="text-muted-foreground">•</span>
                        <button className="text-primary text-sm">View storyline</button>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-center gap-4 px-4 py-4">
                    <button className="flex flex-col items-center gap-1 w-16">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <BellOff size={20} />
                        </div>
                        <span className="text-xs">Mute</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 w-16">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <FolderInput size={20} />
                        </div>
                        <span className="text-xs">Move to</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 w-16">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <Search size={20} />
                        </div>
                        <span className="text-xs">Find</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 w-16">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <MoreHorizontal size={20} />
                        </div>
                        <span className="text-xs">More</span>
                    </button>
                </div>

                {/* Files Section */}
                <div className="px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">Files</h3>
                        <button className="text-primary text-sm">See all</button>
                    </div>

                    {sharedFiles.length > 0 ? (
                        <div className="space-y-3">
                            {sharedFiles.slice(0, 3).map(file => (
                                <div key={file.id} className="flex items-center gap-3 p-2 rounded-lg">
                                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                                        {getFileIcon(file.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm truncate">{file.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Modified by {file.modifiedBy}
                                        </p>
                                    </div>
                                    <button className="p-2">
                                        <MoreHorizontal size={16} className="text-muted-foreground" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No shared files yet</p>
                    )}
                </div>

                {/* Apps Section */}
                <div className="px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">Apps</h3>
                        <button className="text-primary text-sm">See all</button>
                    </div>

                    <div className="space-y-3">
                        <button className="flex items-center gap-3 w-full text-left">
                            <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-primary">
                                <Plus size={20} />
                            </div>
                            <span className="text-primary">Add app</span>
                        </button>
                    </div>
                </div>

                {/* Additional Info */}
                {(userInfo?.email || userInfo?.phone || userInfo?.department) && (
                    <div className="px-4 py-4 border-t border-border">
                        <h3 className="font-semibold mb-4">Contact Info</h3>
                        <div className="space-y-3">
                            {userInfo?.email && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Email</p>
                                    <p className="text-sm">{userInfo.email}</p>
                                </div>
                            )}
                            {userInfo?.phone && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Phone</p>
                                    <p className="text-sm">{userInfo.phone}</p>
                                </div>
                            )}
                            {userInfo?.department && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Department</p>
                                    <p className="text-sm">{userInfo.department}</p>
                                </div>
                            )}
                            {userInfo?.position && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Position</p>
                                    <p className="text-sm">{userInfo.position}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
