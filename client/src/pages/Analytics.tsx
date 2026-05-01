import React from 'react';
import { Card } from '../components/ui/Card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, CheckCircle, Clock, Calendar } from 'lucide-react';

// Mock data for charts
const attendanceData = [
    { month: 'Jan', present: 85, absent: 15 },
    { month: 'Feb', present: 88, absent: 12 },
    { month: 'Mar', present: 92, absent: 8 },
    { month: 'Apr', present: 87, absent: 13 },
    { month: 'May', present: 90, absent: 10 },
    { month: 'Jun', present: 94, absent: 6 },
];

const taskData = [
    { name: 'To Do', value: 12, color: '#3b82f6' },
    { name: 'In Progress', value: 8, color: '#f59e0b' },
    { name: 'Review', value: 5, color: '#8b5cf6' },
    { name: 'Done', value: 25, color: '#10b981' },
];

const departmentData = [
    { department: 'Engineering', employees: 5 },
    { department: 'Product', employees: 2 },
    { department: 'HR', employees: 2 },
    { department: 'Executive', employees: 2 },
    { department: 'QA', employees: 1 },
    { department: 'Admin', employees: 1 },
];

const leaveData = [
    { month: 'Jan', approved: 5, pending: 2, rejected: 1 },
    { month: 'Feb', approved: 7, pending: 1, rejected: 0 },
    { month: 'Mar', approved: 6, pending: 3, rejected: 1 },
    { month: 'Apr', approved: 8, pending: 1, rejected: 2 },
    { month: 'May', approved: 9, pending: 2, rejected: 1 },
    { month: 'Jun', approved: 10, pending: 1, rejected: 0 },
];

export const Analytics: React.FC = () => {
    return (
        <div className="p-6 space-y-6 overflow-auto h-full">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
                <p className="text-muted-foreground">Comprehensive insights into your organization's performance</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Avg Attendance</p>
                            <p className="text-3xl font-bold">89.7%</p>
                            <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                                <TrendingUp size={14} /> +2.3% from last month
                            </p>
                        </div>
                        <Users className="text-primary" size={40} />
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Tasks Completed</p>
                            <p className="text-3xl font-bold">25</p>
                            <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                                <TrendingUp size={14} /> +8 this week
                            </p>
                        </div>
                        <CheckCircle className="text-green-500" size={40} />
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Pending Tasks</p>
                            <p className="text-3xl font-bold">12</p>
                            <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                                <Clock size={14} /> 3 due today
                            </p>
                        </div>
                        <Clock className="text-orange-500" size={40} />
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Leave Requests</p>
                            <p className="text-3xl font-bold">3</p>
                            <p className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                                <Calendar size={14} /> Pending approval
                            </p>
                        </div>
                        <Calendar className="text-blue-500" size={40} />
                    </div>
                </Card>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Attendance Trend */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">Attendance Trend</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={attendanceData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="month" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} name="Present %" />
                            <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="Absent %" />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                {/* Task Status Distribution */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">Task Status Distribution</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={taskData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, value }) => `${name}: ${value}`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {taskData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Department Distribution */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">Employees by Department</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={departmentData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="department" className="text-xs" angle={-45} textAnchor="end" height={80} />
                            <YAxis className="text-xs" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                            <Bar dataKey="employees" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>

                {/* Leave Requests Trend */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">Leave Requests Overview</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={leaveData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="month" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                            <Bar dataKey="approved" stackId="a" fill="#10b981" name="Approved" />
                            <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" />
                            <Bar dataKey="rejected" stackId="a" fill="#ef4444" name="Rejected" />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Summary Table */}
            <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Quick Stats</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 border border-border rounded-lg">
                        <p className="text-2xl font-bold text-primary">12</p>
                        <p className="text-sm text-muted-foreground">Total Employees</p>
                    </div>
                    <div className="text-center p-4 border border-border rounded-lg">
                        <p className="text-2xl font-bold text-green-500">50</p>
                        <p className="text-sm text-muted-foreground">Projects</p>
                    </div>
                    <div className="text-center p-4 border border-border rounded-lg">
                        <p className="text-2xl font-bold text-blue-500">6</p>
                        <p className="text-sm text-muted-foreground">Departments</p>
                    </div>
                    <div className="text-center p-4 border border-border rounded-lg">
                        <p className="text-2xl font-bold text-orange-500">95%</p>
                        <p className="text-sm text-muted-foreground">Satisfaction</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};
