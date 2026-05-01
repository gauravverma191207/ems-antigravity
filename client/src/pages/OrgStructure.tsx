import React, { useState } from 'react';
import { getOrgTree, type TreeNode } from '../lib/mockData';
import { AvatarComponent } from '../components/ui/Avatar';
import { cn } from '../lib/utils';
import { Card } from '../components/ui/Card';
import { ChevronDown, ChevronRight } from 'lucide-react';

const TreeNodeComponent: React.FC<{ node: TreeNode; level: number }> = ({ node, level }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;

    return (
        <div className="flex flex-col items-center">
            <Card
                className={cn(
                    "relative z-10 w-64 p-4 flex items-center gap-3 cursor-pointer transition-all duration-300 hover:shadow-md border-l-4",
                    level === 0 ? "border-l-primary bg-primary/5" : "border-l-secondary bg-card"
                )}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <AvatarComponent src={node.avatar} fallback={node.firstName[0]} />
                <div className="flex-1 min-w-0 text-left">
                    <h4 className="font-bold text-foreground truncate">{node.firstName} {node.lastName}</h4>
                    <p className="text-xs text-muted-foreground truncate">{node.role}</p>
                </div>
                {hasChildren && (
                    <div className="text-muted-foreground">
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </div>
                )}
            </Card>

            {hasChildren && isExpanded && (
                <div className="flex flex-col items-center animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="h-6 w-px bg-border" />
                    <div className="flex gap-8 relative">
                        {/* Horizontal connector line */}
                        {node.children!.length > 1 && (
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[calc(100%-16rem)] h-px bg-border" />
                        )}

                        {node.children!.map((child) => (
                            <div key={child.id} className="flex flex-col items-center relative">
                                <div className="h-6 w-px bg-border" />
                                <TreeNodeComponent node={child} level={level + 1} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export const OrgStructure: React.FC = () => {
    const root = getOrgTree();

    return (
        <div className="h-full overflow-auto p-8 flex justify-center min-w-max">
            <TreeNodeComponent node={root} level={0} />
        </div>
    );
};
