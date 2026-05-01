import React from 'react';
import { Card } from '../ui/Card';
import { AvatarComponent } from '../ui/Avatar';
import { MoreHorizontal, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

const TEAM_MEMBERS = [
    { id: '1', name: 'Sarah Wilson', role: 'Product Designer', status: 'online' },
    { id: '2', name: 'Mike Chen', role: 'Frontend Dev', status: 'busy' },
    { id: '3', name: 'Emma Davis', role: 'Product Manager', status: 'offline' },
    { id: '4', name: 'James Wilson', role: 'Backend Dev', status: 'online' },
];

export const TeamMembers: React.FC = () => {
    return (
        <Card className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="font-semibold text-foreground">My Team</h3>
                    <p className="text-xs text-muted-foreground">{TEAM_MEMBERS.length} members active</p>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="space-y-4 flex-1">
                {TEAM_MEMBERS.map((member) => (
                    <div key={member.id} className="flex items-center gap-3 p-2 hover:bg-accent/50 rounded-lg transition-colors cursor-pointer group">
                        <div className="relative">
                            <AvatarComponent
                                fallback={member.name[0]}
                                className="h-10 w-10 border border-border"
                            />
                            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${member.status === 'online' ? 'bg-green-500' :
                                    member.status === 'busy' ? 'bg-red-500' : 'bg-gray-400'
                                }`} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-medium text-foreground">{member.name}</h4>
                            <p className="text-xs text-muted-foreground">{member.role}</p>
                        </div>
                        <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            Message
                        </Button>
                    </div>
                ))}
            </div>

            <Button variant="ghost" className="w-full mt-4 gap-2 text-primary hover:text-primary/80">
                View All Members
                <ArrowRight size={16} />
            </Button>
        </Card>
    );
};
