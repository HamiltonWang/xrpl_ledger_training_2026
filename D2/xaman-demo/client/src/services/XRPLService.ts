const TESTNET_NODE = 'https://s.altnet.rippletest.net:51234';

interface AccountInfoResponse {
    result?: {
        account_data?: {
            Balance: string;
        };
    };
}

export class XRPLService {
    /**
     * Fetch account balance from XRPL node
     */
    static async getAccountBalance(account: string): Promise<string | null> {
        try {
            const response = await fetch(TESTNET_NODE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: 'account_info',
                    params: [
                        {
                            account,
                            ledger_index: 'validated',
                        },
                    ],
                }),
            });

            const data: AccountInfoResponse = await response.json();

            if (data.result?.account_data) {
                const balanceDrops = data.result.account_data.Balance;
                const balanceXRP = (parseInt(balanceDrops) / 1000000).toFixed(6);
                return balanceXRP;
            }

            return null;
        } catch (error) {
            console.warn('Could not fetch balance from node:', error);
            return null;
        }
    }
}
