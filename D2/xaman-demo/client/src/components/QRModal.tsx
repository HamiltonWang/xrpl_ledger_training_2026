import { useEffect, useRef } from 'react';

interface QRModalProps {
    isOpen: boolean;
    qrImageUrl: string | null;
    status: string;
    onClose: () => void;
}

export function QRModal({ isOpen, qrImageUrl, status, onClose }: QRModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === modalRef.current) {
            onClose();
        }
    };

    return (
        <div className="modal" ref={modalRef} onClick={handleBackdropClick}>
            <div className="modal-content glass-card">
                <div className="modal-header">
                    <h3>Scan with Xaman</h3>
                    <button className="modal-close" onClick={onClose}>
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>
                <div className="modal-body">
                    <div className="qr-container">
                        {qrImageUrl ? (
                            <img
                                src={qrImageUrl}
                                alt="QR Code"
                                width={256}
                                height={256}
                                style={{ borderRadius: '8px' }}
                            />
                        ) : (
                            <div className="loading-spinner"></div>
                        )}
                    </div>
                    <p className="qr-instructions">Open Xaman app and scan this QR code</p>
                    <div className="qr-status">{status}</div>
                </div>
            </div>
        </div>
    );
}
