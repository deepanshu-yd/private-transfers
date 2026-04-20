import React, { useMemo, useState } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider, WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import '@solana/wallet-adapter-react-ui/styles.css';
import Deposit from './Deposit';
import Withdraw from './Withdraw';

function App() {
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
  const endpoint = "http://localhost:8899"; // Localnet
  
  const wallets = useMemo(
      () => [
          new PhantomWalletAdapter(),
      ],
      []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div style={{ maxWidth: '600px', margin: '50px auto', fontFamily: 'sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1>Private Transfers</h1>
              <WalletMultiButton />
            </div>
            
            <div style={{ margin: '20px 0', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
              <button 
                onClick={() => setTab('deposit')}
                style={{ fontWeight: tab === 'deposit' ? 'bold' : 'normal', marginRight: '10px' }}
              >
                Deposit
              </button>
              <button 
                onClick={() => setTab('withdraw')}
                style={{ fontWeight: tab === 'withdraw' ? 'bold' : 'normal' }}
              >
                Withdraw
              </button>
            </div>

            {tab === 'deposit' ? <Deposit /> : <Withdraw />}
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}

export default App;
