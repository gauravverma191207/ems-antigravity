import React, { useState, useMemo, useEffect } from 'react';
import apiClient from '../lib/api';
import { EmployeeCard } from '../components/hrms/EmployeeCard';
import { Search } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const EmployeeDirectory: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState<string>('All');
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const departments = ['All', ...Array.from(new Set(users.map(u => u.department).filter(Boolean)))];

    const filteredUsers = useMemo(() => {
        return users.filter((user: any) => {
            const matchesSearch = (user.firstName + ' ' + user.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesDept = departmentFilter === 'All' || user.department === departmentFilter;
            return matchesSearch && matchesDept;
        });
    }, [searchTerm, departmentFilter]);

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Loading employees...</div>;
    }

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <Input
                        type="text"
                        placeholder="Search employees..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto no-scrollbar">
                    {departments.map(dept => (
                        <Button
                            key={dept}
                            variant={departmentFilter === dept ? "default" : "outline"}
                            size="sm"
                            onClick={() => setDepartmentFilter(dept)}
                            className="whitespace-nowrap"
                        >
                            {dept}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pb-4">
                {filteredUsers.map(user => (
                    <EmployeeCard key={user.id} user={user} onUpdate={fetchUsers} />
                ))}
            </div>

            {filteredUsers.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    No employees found matching your criteria.
                </div>
            )}
        </div>
    );
};
