import { faker } from '@faker-js/faker';

// Seed faker for deterministic data generation across windows
faker.seed(123);

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'Admin' | 'HR' | 'Manager' | 'Employee';
    department: string;
    avatar: string;
    reportsTo?: string; // ID of the manager
    status: 'Active' | 'Offline' | 'In Meeting' | 'On Leave';
}

export interface AttendanceRecord {
    id: string;
    userId: string;
    date: string;
    checkIn: string;
    checkOut?: string;
    status: 'Present' | 'Late' | 'Half Day' | 'Absent' | 'WFH';
    wfhReason?: string;
    approvedBy?: string;
}

// Generate Users
export const generateUsers = (count: number = 50): User[] => {
    const users: User[] = [];
    const departments = ['Engineering', 'Product', 'Design', 'HR', 'Marketing', 'Sales'];

    for (let i = 0; i < count; i++) {
        users.push({
            id: faker.string.uuid(),
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            role: faker.helpers.arrayElement(['Admin', 'HR', 'Manager', 'Employee']),
            department: faker.helpers.arrayElement(departments),
            avatar: faker.image.avatar(),
            status: faker.helpers.arrayElement(['Active', 'Offline', 'In Meeting', 'On Leave']),
        });
    }
    return users;
};

export const MOCK_USERS = generateUsers(50);

export interface TreeNode extends User {
    children?: TreeNode[];
}

// Generate Org Tree Structure
export const getOrgTree = (): TreeNode => {
    const ceo: TreeNode = {
        ...MOCK_USERS[0],
        role: 'Admin',
        department: 'Executive',
        reportsTo: undefined,
        children: []
    };

    // Create a map for O(1) lookup
    const userMap = new Map<string, TreeNode>();
    userMap.set(ceo.id, ceo);

    // Assign random managers to everyone else
    MOCK_USERS.slice(1).forEach(user => {
        const node: TreeNode = { ...user, children: [] };
        userMap.set(user.id, node);

        // Randomly assign to someone already in the map (simple tree building)
        const potentialManagers = Array.from(userMap.values()).filter(u => u.id !== user.id);
        const manager = faker.helpers.arrayElement(potentialManagers);

        if (manager && manager.children) {
            manager.children.push(node);
        }
    });

    return ceo;
};

export interface Message {
    id: string;
    senderId: string;
    content: string;
    timestamp: string;
    type: 'text' | 'image' | 'file' | 'video' | 'code' | 'pdf';
    attachments?: Array<{
        type: 'image' | 'document' | 'video' | 'code' | 'pdf';
        url: string;
        name: string;
        size?: number;
    }>;
    replyTo?: string; // Message ID being replied to
    reactions?: Array<{
        emoji: string;
        userId: string;
    }>;
    forwarded?: boolean;
    mentions?: string[]; // Array of user IDs mentioned
}

export interface Conversation {
    id: string;
    participants: User[];
    lastMessage?: Message;
    unreadCount: number;
    type: 'direct' | 'group';
    name?: string; // For group chats
}

export const generateConversations = (): Conversation[] => {
    const conversations: Conversation[] = [];

    // Create 10 random conversations
    for (let i = 0; i < 10; i++) {
        const isGroup = faker.datatype.boolean({ probability: 0.3 });
        const participants = faker.helpers.arrayElements(MOCK_USERS, isGroup ? 4 : 2);

        conversations.push({
            id: faker.string.uuid(),
            participants,
            type: isGroup ? 'group' : 'direct',
            name: isGroup ? faker.company.name() + ' Team' : undefined,
            unreadCount: faker.number.int({ min: 0, max: 5 }),
            lastMessage: {
                id: faker.string.uuid(),
                senderId: participants[0].id,
                content: faker.lorem.sentence(),
                timestamp: faker.date.recent().toISOString(),
                type: 'text'
            }
        });
    }
    return conversations;
};

export const MOCK_CONVERSATIONS = generateConversations();

export const generateMessages = (_conversationId: string, count: number = 20): Message[] => {
    return Array.from({ length: count }).map(() => ({
        id: faker.string.uuid(),
        senderId: faker.helpers.arrayElement(MOCK_USERS).id,
        content: faker.lorem.sentence(),
        timestamp: faker.date.recent().toISOString(),
        type: 'text' as const
    })).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export interface Task {
    id: string;
    title: string;
    description?: string; // Made optional to match API
    priority: 'Low' | 'Medium' | 'High';
    status: 'Todo' | 'In Progress' | 'Review' | 'Done';
    project?: string; // Simple project name
    projectId?: string; // Optional link to projects table
    isPinned?: boolean; // User-specific pinning
    dueDate: string;
    assignees: User[];
    comments: number;
    attachments: number;
}

export const generateTasks = (count: number = 20): Task[] => {
    return Array.from({ length: count }).map(() => ({
        id: faker.string.uuid(),
        title: faker.hacker.phrase(),
        description: faker.lorem.paragraph(),
        status: faker.helpers.arrayElement(['Todo', 'In Progress', 'Review', 'Done']),
        priority: faker.helpers.arrayElement(['Low', 'Medium', 'High']),
        assignees: faker.helpers.arrayElements(MOCK_USERS, faker.number.int({ min: 1, max: 3 })),
        dueDate: faker.date.future().toISOString(),
        comments: faker.number.int({ min: 0, max: 10 }),
        attachments: faker.number.int({ min: 0, max: 5 })
    }));
};

export const MOCK_TASKS = generateTasks();

export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    allDay?: boolean;
    type: 'meeting' | 'deadline' | 'holiday';
    description?: string;
    attendees?: User[];
    rsvpStatus?: Record<string, 'accepted' | 'rejected' | 'pending'>;
}

export const generateEvents = (count: number = 10): CalendarEvent[] => {
    return Array.from({ length: count }).map(() => {
        const start = faker.date.soon({ days: 30 });
        const end = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour later
        const attendees = faker.helpers.arrayElements(MOCK_USERS, faker.number.int({ min: 1, max: 5 }));

        // Generate RSVP statuses for attendees
        const rsvpStatus: Record<string, 'accepted' | 'rejected' | 'pending'> = {};
        attendees.forEach(user => {
            rsvpStatus[user.id] = faker.helpers.arrayElement(['accepted', 'rejected', 'pending']);
        });

        return {
            id: faker.string.uuid(),
            title: faker.company.catchPhrase(),
            start: start.toISOString(),
            end: end.toISOString(),
            allDay: faker.datatype.boolean({ probability: 0.1 }),
            type: faker.helpers.arrayElement(['meeting', 'deadline', 'holiday']),
            description: faker.lorem.sentence(),
            attendees,
            rsvpStatus
        };
    });
};

export const MOCK_EVENTS = generateEvents();

export interface Holiday {
    id: string;
    date: string;
    name: string;
    type: 'Public' | 'Optional';
}

export const generateHolidays = (year: number = new Date().getFullYear()): Holiday[] => {
    return [
        { id: '1', date: `${year}-01-01`, name: 'New Year\'s Day', type: 'Public' },
        { id: '2', date: `${year}-01-26`, name: 'Republic Day', type: 'Public' },
        { id: '3', date: `${year}-03-25`, name: 'Holi', type: 'Public' },
        { id: '4', date: `${year}-08-15`, name: 'Independence Day', type: 'Public' },
        { id: '5', date: `${year}-10-02`, name: 'Gandhi Jayanti', type: 'Public' },
        { id: '6', date: `${year}-11-12`, name: 'Diwali', type: 'Public' },
        { id: '7', date: `${year}-12-25`, name: 'Christmas', type: 'Public' },
        { id: '8', date: `${year}-04-14`, name: 'Ambedkar Jayanti', type: 'Optional' },
    ];
};

export const MOCK_HOLIDAYS = generateHolidays();

export const generateAttendanceRecords = (userId: string, days: number = 30): AttendanceRecord[] => {
    const records: AttendanceRecord[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        // Skip weekends
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        const isPresent = faker.datatype.boolean({ probability: 0.9 });
        const isLate = faker.datatype.boolean({ probability: 0.2 });

        if (isPresent) {
            const checkInHour = isLate ? 10 : 9;
            const checkIn = new Date(date);
            checkIn.setHours(checkInHour, faker.number.int({ min: 0, max: 30 }));

            const checkOut = new Date(date);
            checkOut.setHours(18, faker.number.int({ min: 0, max: 30 }));

            records.push({
                id: faker.string.uuid(),
                userId,
                date: date.toISOString().split('T')[0],
                checkIn: checkIn.toISOString(),
                checkOut: checkOut.toISOString(),
                status: isLate ? 'Late' : 'Present'
            });
        } else {
            records.push({
                id: faker.string.uuid(),
                userId,
                date: date.toISOString().split('T')[0],
                checkIn: '',
                status: 'Absent'
            });
        }
    }
    return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const MOCK_ATTENDANCE = generateAttendanceRecords('current-user');

export interface CallLog {
    id: string;
    type: 'call' | 'meeting';
    participants: User[];
    duration?: number; // in seconds, only for completed calls
    timestamp: string;
    status: 'completed' | 'missed' | 'scheduled';
    title?: string; // for meetings
}

export const generateCallLogs = (count: number = 20): CallLog[] => {
    const logs: CallLog[] = [];

    for (let i = 0; i < count; i++) {
        const isCall = faker.datatype.boolean({ probability: 0.5 });
        const status = faker.helpers.arrayElement(['completed', 'missed', 'scheduled'] as const);

        logs.push({
            id: faker.string.uuid(),
            type: isCall ? 'call' : 'meeting',
            participants: faker.helpers.arrayElements(MOCK_USERS, faker.number.int({ min: 1, max: 5 })),
            duration: status === 'completed' ? faker.number.int({ min: 60, max: 3600 }) : undefined,
            timestamp: faker.date.recent({ days: 30 }).toISOString(),
            status,
            title: isCall ? undefined : faker.company.catchPhrase()
        });
    }

    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const MOCK_CALL_LOGS = generateCallLogs();
