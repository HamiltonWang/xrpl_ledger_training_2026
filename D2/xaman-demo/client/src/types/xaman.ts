// Xaman API Types
export interface XamanPayloadResponse {
    uuid: string;
    next: {
        always: string;
    };
    refs: {
        qr_png: string;
        qr_matrix: string;
        qr_uri_quality_opts: string[];
        websocket_status: string;
    };
    pushed: boolean;
}

export interface XamanPayloadStatus {
    meta: {
        signed: boolean | null;
        expired: boolean;
        cancelled: boolean;
        return_url_app: string | null;
        return_url_web: string | null;
    };
    response: {
        account?: string;
        environment_node_name?: string;
        hex?: string;
        txid?: string;
    };
    custom_meta?: {
        identifier?: string;
        blob?: unknown;
        instruction?: string;
    };
    application?: {
        name: string;
        description: string;
        disabled: number;
        uuidv4: string;
        icon_url: string;
        issued_user_token?: string;
    };
}

export interface WebSocketMessage {
    payload_uuidv4: string;
    reference_call_uuidv4: string;
    signed: boolean | null;
    user_token: boolean;
    return_url: {
        app: string | null;
        web: string | null;
    };
    opened: boolean;
    expired: boolean;
}

// Application State Types
export interface AppState {
    isConnected: boolean;
    account: string | null;
    balance: string | null;
    network: string;
    userToken: string | null;
}

// Transaction Types
export interface PaymentTransaction {
    destination: string;
    amount: string;
    memo?: string;
}
