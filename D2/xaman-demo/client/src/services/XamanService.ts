import type { XamanPayloadResponse, XamanPayloadStatus, WebSocketMessage } from '../types/xaman';

const PROXY_URL = 'http://localhost:3001';

export class XamanService {
    /**
     * Create a new payload (SignIn or Payment)
     */
    static async createPayload(txjson: Record<string, unknown>, userToken?: string): Promise<XamanPayloadResponse> {
        const body: Record<string, unknown> = { txjson };
        if (userToken) {
            body.user_token = userToken;
        }

        const response = await fetch(`${PROXY_URL}/api/payload`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Failed to create payload');
        }

        return response.json();
    }

    /**
     * Get payload status via HTTP
     */
    static async getPayloadStatus(uuid: string): Promise<XamanPayloadStatus> {
        const response = await fetch(`${PROXY_URL}/api/payload/${uuid}`);

        if (!response.ok) {
            throw new Error('Failed to fetch payload status');
        }

        return response.json();
    }

    /**
     * Monitor payload status using WebSocket (recommended)
     */
    static monitorPayloadStatus(
        websocketUrl: string,
        payloadUuid: string,
        onUpdate: (status: XamanPayloadStatus) => boolean | void,
        signal?: AbortSignal
    ): Promise<XamanPayloadStatus> {
        return new Promise((resolve, reject) => {
            console.log('🔌 Connecting to WebSocket:', websocketUrl);

            const ws = new WebSocket(websocketUrl);
            let resolved = false;

            // Handle external cancellation
            if (signal) {
                signal.addEventListener('abort', () => {
                    if (!resolved) {
                        resolved = true;
                        ws.close();
                        reject(new Error('Cancelled by user'));
                    }
                });
            }

            // Timeout after 5 minutes
            const timeout = setTimeout(() => {
                if (!resolved) {
                    ws.close();
                    reject(new Error('Connection timeout - please try again'));
                }
            }, 300000);

            ws.onopen = () => {
                console.log('✅ WebSocket connected');
            };

            ws.onmessage = async (event) => {
                try {
                    const data: WebSocketMessage = JSON.parse(event.data);
                    console.log('📨 WebSocket message:', data);

                    // Check if payload is signed
                    if (data.signed !== undefined && data.signed !== null) {
                        resolved = true;
                        clearTimeout(timeout);
                        ws.close();

                        if (data.signed === true) {
                            console.log('✅ Payload signed successfully');
                            // Fetch full payload details
                            try {
                                const status = await XamanService.getPayloadStatus(payloadUuid);
                                const shouldStop = onUpdate(status);
                                if (shouldStop) {
                                    resolve(status);
                                }
                            } catch (err) {
                                reject(err);
                            }
                        } else {
                            console.log('❌ Payload rejected by user');
                            reject(new Error('Sign-in was rejected'));
                        }
                    }

                    // Check if expired
                    if (data.expired === true) {
                        resolved = true;
                        clearTimeout(timeout);
                        ws.close();
                        reject(new Error('QR code expired - please try again'));
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('❌ WebSocket error:', error);
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(new Error('Connection error - please try again'));
                }
            };

            ws.onclose = () => {
                console.log('🔌 WebSocket closed');
                clearTimeout(timeout);
                if (!resolved) {
                    resolved = true;
                    reject(new Error('Connection closed unexpectedly'));
                }
            };
        });
    }

    /**
     * Create a SignIn payload
     */
    static async createSignInPayload(): Promise<XamanPayloadResponse> {
        return this.createPayload({
            TransactionType: 'SignIn',
        });
    }

    /**
     * Create a Payment payload
     */
    static async createPaymentPayload(
        destination: string,
        amount: string,
        memo?: string,
        userToken?: string
    ): Promise<XamanPayloadResponse> {
        const txjson: Record<string, unknown> = {
            TransactionType: 'Payment',
            Destination: destination,
            Amount: (parseFloat(amount) * 1000000).toString(), // Convert to drops
        };

        if (memo) {
            // Encode memo to hex
            const hexMemo = Array.from(new TextEncoder().encode(memo))
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')
                .toUpperCase();

            txjson.Memos = [
                {
                    Memo: {
                        MemoData: hexMemo,
                    },
                },
            ];
        }

        return this.createPayload(txjson, userToken);
    }
}
