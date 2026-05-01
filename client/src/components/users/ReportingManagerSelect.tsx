import React, { useState, useEffect } from 'react';
import apiClient from '../../lib/api';
import toast from 'react-hot-toast';

interface User {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface ReportingManagerSelectProps {
    employeeId: string;
    currentManagerId?: string | null;
    onAssign?: () => void;
}

export const ReportingManagerSelect: React.FC<ReportingManagerSelectProps> = ({
    employeeId,
    currentManagerId,
    onAssign
}) => {
    const [managers, setManagers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedManager, setSelectedManager] = useState<string>(currentManagerId || '');

    useEffect(() => {
        fetchPotentialManagers();
    }, []);

    const fetchPotentialManagers = async () => {
        try {
            const response = await apiClient.get('/users');
            // Filter out the employee themselves to prevent self-reporting
            const validManagers = response.data.filter((u: User) => u.id !== employeeId);
            setManagers(validManagers);
        } catch (error) {
            console.error('Failed to fetch managers:', error);
        }
    };

    const handleAssign = async (managerId: string) => {
        try {
            setLoading(true);
            await apiClient.put(`/users/${employeeId}/manager`, { managerId });
            setSelectedManager(managerId);
            toast.success('Reporting manager assigned');
            if (onAssign) onAssign();
        } catch (error) {
            console.error('Failed to assign manager:', error);
            toast.error('Failed to assign manager');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-1.5 sm:gap-2 w-full">
            <label className="text-xs font-medium text-muted-foreground text-left">Reporting To</label>
            <select
                value={selectedManager}
                onChange={(e) => handleAssign(e.target.value)}
                disabled={loading}
                className="w-full min-h-[32px] sm:min-h-[36px] text-xs sm:text-sm rounded-md border border-input bg-background px-2 sm:px-3 py-1.5 sm:py-2 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
                <option value="" disabled>Select Manager</option>
                {managers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                        {manager.firstName} {manager.lastName} ({manager.role})
                    </option>
                ))}
            </select>
        </div>
    );
};
