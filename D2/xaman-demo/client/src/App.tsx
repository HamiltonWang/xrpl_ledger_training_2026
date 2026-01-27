import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import { QRModal } from './components/QRModal';
import { StatusMessage } from './components/StatusMessage';
import { XamanService } from './services/XamanService';
import { XRPLService } from './services/XRPLService';
import type { AppState, PaymentTransaction } from './types/xaman';

function App() {
  // Refs for cancellation
  const abortControllerRef = useRef<AbortController | null>(null);
  // State
  const [appState, setAppState] = useState<AppState>({
    isConnected: false,
    account: null,
    balance: null,
    network: 'testnet',
    userToken: null,
  });

  const [isConnecting, setIsConnecting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [qrStatus, setQrStatus] = useState('Waiting for approval...');
  const [statusMessage, setStatusMessage] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const [paymentForm, setPaymentForm] = useState<PaymentTransaction>({
    destination: '',
    amount: '',
    memo: '',
  });

  // Load saved session
  useEffect(() => {
    const savedAccount = localStorage.getItem('xaman_account');
    if (savedAccount) {
      try {
        const accountData = JSON.parse(savedAccount);
        setAppState((prev) => ({
          ...prev,
          account: accountData.address,
          userToken: accountData.userToken || null,
          isConnected: true,
        }));
        fetchAccountBalance(accountData.address);
      } catch (error) {
        console.error('Error loading saved session:', error);
        localStorage.removeItem('xaman_account');
      }
    }
  }, []);

  // Fetch account balance
  const fetchAccountBalance = useCallback(async (account: string) => {
    const balance = await XRPLService.getAccountBalance(account);
    if (balance) {
      setAppState((prev) => ({ ...prev, balance }));
    }
  }, []);

  // Show status message
  const showStatus = useCallback(
    (message: string, type: 'success' | 'error' | 'info') => {
      setStatusMessage({ message, type });
    },
    []
  );

  // Handle Close Modal manually
  const handleCloseQRModal = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setQrModalOpen(false);
    setIsConnecting(false);
    setIsSending(false);
  }, []);

  // Handle Connect
  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      showStatus('Opening Xaman connection...', 'info');

      // Create SignIn payload
      const payload = await XamanService.createSignInPayload();
      console.log('Payload created:', payload.uuid);

      // Show QR modal
      setQrModalOpen(true);
      setQrImageUrl(payload.refs.qr_png);
      setQrStatus('Waiting for you to scan the QR code...');

      // Setup AbortController for this request
      abortControllerRef.current = new AbortController();

      // Monitor payload status using WebSocket
      await XamanService.monitorPayloadStatus(
        payload.refs.websocket_status,
        payload.uuid,
        (status) => {
          if (status.meta.signed === true && status.response.account) {
            const account = status.response.account;
            const network = status.response.environment_node_name || 'testnet';

            setAppState({
              isConnected: true,
              account,
              balance: null,
              network,
              userToken: status.application?.issued_user_token || null,
            });

            // Save session
            localStorage.setItem(
              'xaman_account',
              JSON.stringify({
                address: account,
                userToken: status.application?.issued_user_token || null
              })
            );

            setQrModalOpen(false);
            fetchAccountBalance(account);
            showStatus('✅ Successfully connected to Xaman!', 'success');
            return true;
          } else if (status.meta.signed === false) {
            setQrModalOpen(false);
            throw new Error('Sign-in was rejected');
          }
          return false;
        },
        abortControllerRef.current.signal
      );
    } catch (error) {
      console.error('Connection error:', error);
      showStatus(
        `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
      setQrModalOpen(false);
    } finally {
      setIsConnecting(false);
    }
  };

  // Handle Disconnect
  const handleDisconnect = () => {
    setAppState({
      isConnected: false,
      account: null,
      balance: null,
      network: 'testnet',
      userToken: null,
    });
    localStorage.removeItem('xaman_account');
    showStatus('Disconnected from Xaman', 'info');
  };

  // Handle Payment
  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentForm.destination || !paymentForm.amount) {
      showStatus('Please fill in all required fields', 'error');
      return;
    }

    try {
      setIsSending(true);
      showStatus('Creating payment request...', 'info');

      // Create payment payload
      const payload = await XamanService.createPaymentPayload(
        paymentForm.destination,
        paymentForm.amount,
        paymentForm.memo,
        appState.userToken || undefined
      );

      console.log('Payment payload created:', payload.uuid);

      // Show QR modal
      setQrModalOpen(true);
      setQrImageUrl(payload.refs.qr_png);
      if (payload.pushed) {
        setQrStatus('🚀 Push notification sent! Please check your Xaman app on your phone. If you don\'t see it, you can still scan the QR code below.');
        console.log('✅ Push notification triggered for token:', appState.userToken);
      } else {
        setQrStatus('Please scan the QR code below with your Xaman app to approve the payment.');
        console.log('ℹ️ No user token found, push notification skipped.');
      }

      // Setup AbortController for this request
      abortControllerRef.current = new AbortController();

      // Monitor payload status using WebSocket
      await XamanService.monitorPayloadStatus(
        payload.refs.websocket_status,
        payload.uuid,
        (status) => {
          if (status.meta.signed === true) {
            setQrModalOpen(false);
            showStatus(
              `✅ Payment of ${paymentForm.amount} XRP sent successfully!`,
              'success'
            );
            // Reset form
            setPaymentForm({ destination: '', amount: '', memo: '' });
            // Refresh balance
            if (appState.account) {
              setTimeout(() => fetchAccountBalance(appState.account!), 2000);
            }
            return true;
          } else if (status.meta.signed === false) {
            setQrModalOpen(false);
            throw new Error('Payment was rejected or cancelled');
          }
          return false;
        },
        abortControllerRef.current.signal
      );
    } catch (error) {
      console.error('Payment error:', error);
      showStatus(
        `Payment failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
      setQrModalOpen(false);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <div className="background-gradient"></div>
      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="logo">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="20" cy="20" r="20" fill="url(#gradient1)" />
              <path
                d="M20 10L25 15L20 20L15 15L20 10Z"
                fill="white"
                opacity="0.9"
              />
              <path
                d="M20 20L25 25L20 30L15 25L20 20Z"
                fill="white"
                opacity="0.7"
              />
              <defs>
                <linearGradient id="gradient1" x1="0" y1="0" x2="40" y2="40">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
            <h1>Xaman Demo</h1>
          </div>
          <div className="network-badge">
            <span className="status-dot"></span>
            <span>Testnet</span>
          </div>
        </header>

        <main className="main-content">
          {/* Connection Card */}
          {!appState.isConnected && (
            <div className="glass-card">
              <div className="card-header">
                <h2>Connect Your Wallet</h2>
                <p>Connect to Xaman wallet to interact with the XRP Ledger</p>
              </div>
              <div className="card-body">
                <button
                  className="btn btn-primary btn-large"
                  onClick={handleConnect}
                  disabled={isConnecting}
                >
                  {isConnecting ? (
                    <>
                      <div
                        className="loading-spinner"
                        style={{ width: '20px', height: '20px', borderWidth: '2px' }}
                      ></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" ry="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Connect Xaman Wallet
                    </>
                  )}
                </button>
                <div className="info-text">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  Make sure you have Xaman wallet installed on your mobile device
                </div>
              </div>
            </div>
          )}

          {/* Account Info Card */}
          {appState.isConnected && (
            <div className="glass-card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Account Information</h2>
                <button className="btn btn-secondary btn-small" onClick={handleDisconnect}>
                  Disconnect
                </button>
              </div>
              <div className="card-body">
                <div className="account-info">
                  <div className="info-row">
                    <span className="label">Address</span>
                    <span className="value monospace">{appState.account}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Balance</span>
                    <span className="value">
                      <span className="balance-amount">
                        {appState.balance || '0'}
                      </span>{' '}
                      XRP
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">Network</span>
                    <span className="value">{appState.network || 'Testnet'}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Push Notifications</span>
                    <span className={`value ${appState.userToken ? 'status-success' : 'status-warning'}`}>
                      {appState.userToken ? '✅ Enabled' : '⚠️ Disabled (Scan QR to enable)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Transaction Card */}
          {appState.isConnected && (
            <div className="glass-card">
              <div className="card-header">
                <h2>Send Payment</h2>
                <p>Send XRP to another address</p>
              </div>
              <div className="card-body">
                <form onSubmit={handlePayment}>
                  <div className="form-group">
                    <label htmlFor="destinationAddress">Destination Address</label>
                    <input
                      type="text"
                      id="destinationAddress"
                      className="form-input"
                      placeholder="rN7n7otQDd6FczFgLdlqtyMVrn3NnrcVcN"
                      value={paymentForm.destination}
                      onChange={(e) =>
                        setPaymentForm((prev) => ({
                          ...prev,
                          destination: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="amount">Amount (XRP)</label>
                    <input
                      type="number"
                      id="amount"
                      className="form-input"
                      placeholder="10"
                      step="0.000001"
                      min="0.000001"
                      value={paymentForm.amount}
                      onChange={(e) =>
                        setPaymentForm((prev) => ({
                          ...prev,
                          amount: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="memo">Memo (Optional)</label>
                    <input
                      type="text"
                      id="memo"
                      className="form-input"
                      placeholder="Payment memo"
                      value={paymentForm.memo}
                      onChange={(e) =>
                        setPaymentForm((prev) => ({
                          ...prev,
                          memo: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-large"
                    disabled={isSending}
                  >
                    {isSending ? (
                      <>
                        <div
                          className="loading-spinner"
                          style={{ width: '20px', height: '20px', borderWidth: '2px' }}
                        ></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <line x1="22" y1="2" x2="11" y2="13" />
                          <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                        Send Payment
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Status Message */}
          {statusMessage && (
            <StatusMessage
              message={statusMessage.message}
              type={statusMessage.type}
              onDismiss={() => setStatusMessage(null)}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="footer">
          <p>Built with ❤️ for the XRP Ledger Community</p>
          <div className="footer-links">
            <a href="https://xrpl.org" target="_blank" rel="noopener noreferrer">
              XRPL Docs
            </a>
            <a href="https://xaman.app" target="_blank" rel="noopener noreferrer">
              Xaman Wallet
            </a>
          </div>
        </footer>
      </div>

      {/* QR Modal */}
      <QRModal
        isOpen={qrModalOpen}
        qrImageUrl={qrImageUrl}
        status={qrStatus}
        onClose={handleCloseQRModal}
      />
    </>
  );
}

export default App;
