import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
    variant?: 'spinner' | 'dots';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
    variant = 'spinner',
    size = 'md',
    className
}) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8'
    };

    if (variant === 'dots') {
        return (
            <div className={cn("flex space-x-1", className)}>
                <div className={cn("bg-primary rounded-full animate-bounce [animation-delay:-0.3s]", sizeClasses[size])}></div>
                <div className={cn("bg-primary rounded-full animate-bounce [animation-delay:-0.15s]", sizeClasses[size])}></div>
                <div className={cn("bg-primary rounded-full animate-bounce", sizeClasses[size])}></div>
            </div>
        );
    }

    return (
        <Loader2
            className={cn(
                "animate-spin text-primary",
                sizeClasses[size],
                className
            )}
        />
    );
};
