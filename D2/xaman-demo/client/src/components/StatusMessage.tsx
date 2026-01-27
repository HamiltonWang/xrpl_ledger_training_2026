import { useEffect } from 'react';

interface StatusMessageProps {
    message: string;
    type: 'success' | 'error' | 'info';
    onDismiss: () => void;
}

export function StatusMessage({ message, type, onDismiss }: StatusMessageProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss();
        }, 5000);

        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div className="glass-card">
            <div className={`status-message ${type}`}>{message}</div>
        </div>
    );
}
