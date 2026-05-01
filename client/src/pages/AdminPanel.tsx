import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { AvatarComponent } from '../components/ui/Avatar';
import { Plus, Edit, Search, Shield } from 'lucide-react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { PERMISSIONS } from '../lib/permissions';

interface Employee {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    role: string;
    department: string;
    dateOfJoining: string;
    dateOfBirth: string;
    yearsOfExperience: number;
    avatar: string;
}

interface PermissionDefinition {
    key: string;
    label: string;
    description: string;
    group: string;
}

interface AccessProfile {
    id: string;
    name: string;
    description?: string;
    permissions: string[];
}

interface UserAccess {
    profiles: AccessProfile[];
    overrides: Array<{
        permissionKey: string;
        effect: 'allow' | 'deny';
    }>;
    permissions: Record<string, boolean>;
    isSuperAdmin: boolean;
}

export const AdminPanel: React.FC = () => {
    const { hasPermission } = useAuth();
    const navigate = useNavigate();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    // Check if user is admin
    useEffect(() => {
        if (!hasPermission(PERMISSIONS.ADMIN_VIEW)) {
            toast.error('Access denied');
            navigate('/');
        }
    }, [hasPermission, navigate]);

    async function fetchEmployees() {
        try {
            const response = await apiClient.get('/users');
            setEmployees(response.data);
        } catch {
            toast.error('Failed to fetch employees');
        }
    }

    useEffect(() => {
        fetchEmployees();
    }, []);

    const filteredEmployees = employees.filter(emp =>
        `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.department}`.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!hasPermission(PERMISSIONS.ADMIN_VIEW)) {
        return null;
    }

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <Shield className="text-primary" size={32} />
                        <h1 className="text-4xl font-bold">Admin Panel</h1>
                    </div>
                    <p className="text-muted-foreground">
                        Manage employees and organization settings
                    </p>
                </div>

                {/* Actions Bar */}
                <div className="flex items-center justify-between mb-6 gap-4">
                    <div className="flex-1 max-w-md">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <Input
                                type="text"
                                placeholder="Search employees..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>
                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="gap-2"
                    >
                        <Plus size={18} />
                        Add Employee
                    </Button>
                </div>

                {/* Employee Stats */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <Card className="p-4">
                        <p className="text-sm text-muted-foreground">Total Employees</p>
                        <p className="text-3xl font-bold">{employees.length}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-sm text-muted-foreground">Departments</p>
                        <p className="text-3xl font-bold">
                            {new Set(employees.map(e => e.department)).size}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-sm text-muted-foreground">Roles</p>
                        <p className="text-3xl font-bold">
                            {new Set(employees.map(e => e.role)).size}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-sm text-muted-foreground">Avg Experience</p>
                        <p className="text-3xl font-bold">
                            {Math.round(employees.reduce((sum, e) => sum + e.yearsOfExperience, 0) / employees.length || 0)} yrs
                        </p>
                    </Card>
                </div>

                {/* Employee Table */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">All Employees</h2>
                    <div className="space-y-2">
                        {filteredEmployees.map((employee) => (
                            <div
                                key={employee.id}
                                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    <AvatarComponent
                                        src={employee.avatar}
                                        fallback={employee.firstName[0]}
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium">
                                            {employee.firstName} {employee.lastName}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {employee.email}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium">{employee.role}</p>
                                        <p className="text-xs text-muted-foreground">{employee.department}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-muted-foreground">Experience</p>
                                        <p className="text-sm font-medium">{employee.yearsOfExperience} years</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-muted-foreground">Joined</p>
                                        <p className="text-sm font-medium">
                                            {new Date(employee.dateOfJoining).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setEditingEmployee(employee)}
                                >
                                    <Edit size={18} />
                                </Button>
                            </div>
                        ))}
                    </div>
                </Card>

                {hasPermission(PERMISSIONS.ACCESS_MANAGE) && (
                    <AccessControlPanel employees={employees} />
                )}
            </div>

            {/* Create/Edit Modal */}
            {(isCreateModalOpen || editingEmployee) && (
                <EmployeeModal
                    employee={editingEmployee}
                    onClose={() => {
                        setIsCreateModalOpen(false);
                        setEditingEmployee(null);
                    }}
                    onSuccess={() => {
                        fetchEmployees();
                        setIsCreateModalOpen(false);
                        setEditingEmployee(null);
                    }}
                />
            )}
        </div>
    );
};

const AccessControlPanel: React.FC<{ employees: Employee[] }> = ({ employees }) => {
    const [permissions, setPermissions] = useState<PermissionDefinition[]>([]);
    const [profiles, setProfiles] = useState<AccessProfile[]>([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([]);
    const [overrideEffects, setOverrideEffects] = useState<Record<string, 'inherit' | 'allow' | 'deny'>>({});
    const [userAccess, setUserAccess] = useState<UserAccess | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadAccessData = async () => {
            try {
                const [permissionsResponse, profilesResponse] = await Promise.all([
                    apiClient.get('/access-control/permissions'),
                    apiClient.get('/access-control/profiles'),
                ]);
                setPermissions(permissionsResponse.data);
                setProfiles(profilesResponse.data);
            } catch (error) {
                console.error('Failed to load access control data:', error);
                toast.error('Failed to load access controls');
            }
        };

        loadAccessData();
    }, []);

    useEffect(() => {
        if (!selectedUserId) {
            setUserAccess(null);
            setSelectedProfileIds([]);
            setOverrideEffects({});
            return;
        }

        const loadUserAccess = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get(`/access-control/users/${selectedUserId}`);
                const access: UserAccess = response.data;
                setUserAccess(access);
                setSelectedProfileIds(access.profiles.map((profile) => profile.id));
                setOverrideEffects(access.overrides.reduce<Record<string, 'allow' | 'deny'>>((acc, override) => {
                    acc[override.permissionKey] = override.effect;
                    return acc;
                }, {}));
            } catch (error) {
                console.error('Failed to load user access:', error);
                toast.error('Failed to load user access');
            } finally {
                setIsLoading(false);
            }
        };

        loadUserAccess();
    }, [selectedUserId]);

    const toggleProfile = (profileId: string) => {
        setSelectedProfileIds((current) => (
            current.includes(profileId)
                ? current.filter((id) => id !== profileId)
                : [...current, profileId]
        ));
    };

    const saveAccess = async () => {
        if (!selectedUserId) return;

        try {
            setIsSaving(true);
            const overrides = Object.entries(overrideEffects)
                .filter(([, effect]) => effect !== 'inherit')
                .map(([permissionKey, effect]) => ({ permissionKey, effect }));

            await apiClient.put(`/access-control/users/${selectedUserId}/profiles`, {
                profileIds: selectedProfileIds,
            });
            const response = await apiClient.put(`/access-control/users/${selectedUserId}/overrides`, {
                overrides,
            });
            setUserAccess(response.data);
            toast.success('Access updated');
        } catch (error) {
            console.error('Failed to save access:', error);
            toast.error('Failed to save access');
        } finally {
            setIsSaving(false);
        }
    };

    const groupedPermissions = permissions.reduce<Record<string, PermissionDefinition[]>>((acc, permission) => {
        if (!acc[permission.group]) acc[permission.group] = [];
        acc[permission.group].push(permission);
        return acc;
    }, {});

    return (
        <Card className="p-6 mt-6">
            <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-xl font-bold">Access Control</h2>
                    <p className="text-sm text-muted-foreground">
                        Assign profiles and allow/deny individual permissions for each employee.
                    </p>
                </div>
                <div className="flex gap-3">
                    <select
                        value={selectedUserId}
                        onChange={(event) => setSelectedUserId(event.target.value)}
                        className="h-10 min-w-[260px] rounded-md border border-input bg-background px-3"
                    >
                        <option value="">Select employee</option>
                        {employees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                                {employee.firstName} {employee.lastName} - {employee.role}
                            </option>
                        ))}
                    </select>
                    <Button onClick={saveAccess} disabled={!selectedUserId || isSaving}>
                        {isSaving ? 'Saving...' : 'Save Access'}
                    </Button>
                </div>
            </div>

            {selectedUserId && (
                <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
                    <div className="space-y-3">
                        <h3 className="font-semibold">Access Profiles</h3>
                        {profiles.map((profile) => (
                            <label key={profile.id} className="flex items-start gap-3 rounded-md border border-border p-3">
                                <input
                                    type="checkbox"
                                    checked={selectedProfileIds.includes(profile.id)}
                                    onChange={() => toggleProfile(profile.id)}
                                    className="mt-1"
                                />
                                <span>
                                    <span className="block text-sm font-medium">{profile.name}</span>
                                    <span className="block text-xs text-muted-foreground">{profile.description}</span>
                                </span>
                            </label>
                        ))}
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold">Permission Overrides</h3>
                            {userAccess?.isSuperAdmin && (
                                <span className="text-xs text-amber-600 bg-amber-500/10 px-2 py-1 rounded">
                                    Root Super Admin always has all permissions
                                </span>
                            )}
                        </div>
                        {isLoading ? (
                            <p className="text-sm text-muted-foreground">Loading permissions...</p>
                        ) : (
                            <div className="max-h-[520px] overflow-y-auto rounded-md border border-border">
                                {Object.entries(groupedPermissions).map(([group, groupPermissions]) => (
                                    <div key={group} className="border-b border-border last:border-b-0">
                                        <div className="sticky top-0 bg-muted px-4 py-2 text-sm font-semibold">{group}</div>
                                        {groupPermissions.map((permission) => (
                                            <div key={permission.key} className="grid grid-cols-[1fr_140px] gap-4 px-4 py-3 border-t border-border/60">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-medium">{permission.label}</p>
                                                        {userAccess?.permissions?.[permission.key] && (
                                                            <span className="text-[11px] text-green-600 bg-green-500/10 px-2 py-0.5 rounded">Effective</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">{permission.description}</p>
                                                </div>
                                                <select
                                                    value={overrideEffects[permission.key] || 'inherit'}
                                                    onChange={(event) => setOverrideEffects({
                                                        ...overrideEffects,
                                                        [permission.key]: event.target.value as 'inherit' | 'allow' | 'deny',
                                                    })}
                                                    className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                                                >
                                                    <option value="inherit">Inherit</option>
                                                    <option value="allow">Allow</option>
                                                    <option value="deny">Deny</option>
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
};

// Employee Create/Edit Modal
const EmployeeModal: React.FC<{
    employee: Employee | null;
    onClose: () => void;
    onSuccess: () => void;
}> = ({ employee, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        email: employee?.email || '',
        username: employee?.username || '',
        password: '',
        firstName: employee?.firstName || '',
        lastName: employee?.lastName || '',
        role: employee?.role || 'Frontend Developer',
        department: employee?.department || 'Engineering',
        dateOfJoining: employee?.dateOfJoining || '',
        dateOfBirth: employee?.dateOfBirth || '',
        yearsOfExperience: employee?.yearsOfExperience || 0,
        reportingTo: '',
    });

    const roles = [
        'Frontend Developer',
        'Backend Developer',
        'Lead Software Engineer',
        'Business Analyst',
        'Lead Business Analyst',
        'HR',
        'Lead HR',
        'CEO',
        'CTO',
        'Tester',
        'Admin'
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (employee) {
                // Edit mode - allow updating all fields
                const updateData: any = {};
                if (formData.password) updateData.password = formData.password;
                if (formData.dateOfBirth) updateData.dateOfBirth = formData.dateOfBirth;
                if (formData.dateOfJoining) updateData.dateOfJoining = formData.dateOfJoining;
                updateData.role = formData.role;
                updateData.department = formData.department;
                updateData.firstName = formData.firstName;
                updateData.lastName = formData.lastName;
                updateData.yearsOfExperience = formData.yearsOfExperience;

                await apiClient.patch(`/users/${employee.id}`, updateData);
                toast.success('Employee updated successfully!');
            } else {
                // Create mode
                await apiClient.post('/users', formData);
                toast.success('Employee created successfully!');
            }
            onSuccess();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const isEditMode = !!employee;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                <h2 className="text-2xl font-bold mb-6">
                    {isEditMode ? 'Edit Employee' : 'Create New Employee'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">First Name *</label>
                            <Input
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Last Name *</label>
                            <Input
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Email *</label>
                            <Input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                disabled={isEditMode} // Email usually stays unique/locked or needs special handling
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Username *</label>
                            <Input
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                                disabled={isEditMode} // Username usually stays locked
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Password {!isEditMode && '*'}
                        </label>
                        <Input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required={!isEditMode}
                            placeholder={isEditMode ? 'Leave blank to keep current' : ''}
                        />
                        {isEditMode && <p className="text-xs text-muted-foreground mt-1">Editable field</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Role *</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full h-10 px-3 rounded-md border border-input bg-background"
                            >
                                {roles.map((role) => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Department *</label>
                            <Input
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Date of Birth *</label>
                            <Input
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                required
                            />
                            {isEditMode && <p className="text-xs text-muted-foreground mt-1">Editable field</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Date of Joining *</label>
                            <Input
                                type="date"
                                value={formData.dateOfJoining}
                                onChange={(e) => setFormData({ ...formData, dateOfJoining: e.target.value })}
                                required
                            />
                            {isEditMode && <p className="text-xs text-muted-foreground mt-1">Editable field</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Years of Experience *</label>
                        <Input
                            type="number"
                            value={formData.yearsOfExperience}
                            onChange={(e) => setFormData({ ...formData, yearsOfExperience: parseInt(e.target.value) })}
                            required
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button type="submit" className="flex-1">
                            {isEditMode ? 'Update Employee' : 'Create Employee'}
                        </Button>
                        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                            Cancel
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};
