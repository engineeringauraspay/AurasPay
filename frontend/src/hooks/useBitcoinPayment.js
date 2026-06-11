import { useAppKit, useAppKitProvider, useAppKitAccount } from '@reown/appkit/react';
import toast from 'react-hot-toast';

export const useBitcoinPayment = () => {
  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider('bip122');
  const { address, isConnected } = useAppKitAccount();

  /**
   * Open WalletConnect modal to connect Bitcoin wallet
   */
  const connectWallet = () => {
    try {
      console.log('Opening Bitcoin WalletConnect modal...');
      open({ view: 'Connect' });
      console.log('Bitcoin WalletConnect modal opened');
    } catch (error) {
      console.error('Error opening WalletConnect modal:', error);
      toast.error('Failed to open wallet connection');
      throw error;
    }
  };

  /**
   * Send Bitcoin payment using WalletConnect
   * @param {string} recipientAddress - Bitcoin recipient address
   * @param {string} amountBTC - Amount in BTC
   * @returns {Promise<string>} - Transaction signature/hash
   */
  const sendPayment = async (recipientAddress, amountBTC) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      if (!walletProvider) {
        toast.error('Bitcoin wallet provider not available');
        throw new Error('Bitcoin provider not available');
      }

      // Convert BTC to satoshis (1 BTC = 100,000,000 satoshis)
      const amountSatoshis = Math.floor(parseFloat(amountBTC) * 100000000).toString();

      console.log('Sending Bitcoin payment:', {
        from: address,
        to: recipientAddress,
        amountBTC,
        amountSatoshis
      });

      // Send Bitcoin transaction using WalletConnect
      const signature = await walletProvider.sendTransfer({
        recipient: recipientAddress,
        amount: amountSatoshis,
      });

      console.log('Bitcoin transaction sent:', signature);

      if (signature && typeof signature === 'string') {
        toast.success(`Transaction sent! Hash: ${signature.slice(0, 10)}...`, {
          duration: 6000,
          icon: '✅'
        });
      } else {
        toast.success('Bitcoin transaction submitted successfully!', {
          duration: 6000,
          icon: '✅'
        });
      }

      return signature;
    } catch (error) {
      console.error('Bitcoin payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User canceled')) {
        toast.error('Transaction rejected');
      } else if (error.name === 'MethodNotSupportedError') {
        toast.error('This wallet does not support Bitcoin transfers');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Get Bitcoin account addresses
   */
  const getAddresses = async () => {
    try {
      if (!walletProvider) {
        throw new Error('Bitcoin provider not available');
      }

      const addresses = await walletProvider.getAccountAddresses();
      return addresses;
    } catch (error) {
      console.error('Error getting Bitcoin addresses:', error);
      throw error;
    }
  };

  return {
    // State
    address,
    isConnected,
    walletProvider,

    // Actions
    connectWallet,
    sendPayment,
    getAddresses,
  };
};
