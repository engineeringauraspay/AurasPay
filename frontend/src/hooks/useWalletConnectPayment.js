import { useAccount, useConnect, useSendTransaction, useDisconnect, useSwitchChain } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { parseEther, encodeFunctionData } from 'viem';
import { bsc } from '@reown/appkit/networks';
import toast from 'react-hot-toast';

const ERC20_ABI = [
  {
    name: 'transfer',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [{ name: '', type: 'bool' }]
  }
];

export const useWalletConnectPayment = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { sendTransactionAsync, data: txHash, error, isPending } = useSendTransaction();
  const { disconnect } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();
  const { open } = useAppKit();

  /**
   * Open WalletConnect modal to connect wallet
   */
  const connectWallet = () => {
    try {
      console.log('Opening WalletConnect modal...');
      open();
      console.log('WalletConnect modal opened');
    } catch (error) {
      console.error('Error opening WalletConnect modal:', error);
      toast.error('Failed to open wallet connection');
      throw error;
    }
  };

  /**
   * Send Ethereum payment using WalletConnect
   * @param {string} toAddress - Recipient address
   * @param {string} amountEth - Amount in ETH
   * @returns {Promise<string>} - Transaction hash
   */
  const sendPayment = async (toAddress, amountEth) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      console.log('Sending payment:', { from: address, to: toAddress, amount: amountEth });

      const hash = await sendTransactionAsync({
        to: toAddress,
        value: parseEther(amountEth),
      });

      console.log('Transaction sent:', hash);

      if (hash) {
        toast.success(`Transaction sent! Hash: ${hash.slice(0, 10)}...`, {
          duration: 6000,
          icon: '✅'
        });
      } else {
        toast.success('Transaction submitted successfully!', {
          duration: 6000,
          icon: '✅'
        });
      }

      return hash;
    } catch (error) {
      console.error('Payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds') || error.message?.includes('exceeds the balance')) {
        toast.error('Insufficient funds. Your wallet does not have enough ETH to complete this payment including gas fees.');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Send ERC-20 token payment (USDT/USDC on Ethereum)
   * @param {string} contractAddress - Token contract address
   * @param {string} toAddress - Recipient address
   * @param {string} amountWei - Amount in smallest unit (e.g. 1000000 for 1 USDC)
   */
  const sendTokenPayment = async (contractAddress, toAddress, amountWei) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      const data = encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [toAddress, BigInt(amountWei)]
      });

      console.log('Sending ERC-20 token payment:', { contractAddress, toAddress, amountWei });

      const hash = await sendTransactionAsync({
        to: contractAddress,
        data,
        value: BigInt(0),
      });

      console.log('Token transaction sent:', hash);

      if (hash) {
        toast.success(`Transaction sent! Hash: ${hash.slice(0, 10)}...`, { duration: 6000, icon: '✅' });
      } else {
        toast.success('Transaction submitted successfully!', { duration: 6000, icon: '✅' });
      }

      return hash;
    } catch (error) {
      console.error('Token payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds') || error.message?.includes('exceeds the balance')) {
        toast.error('Insufficient ETH for gas fees. You need ETH in your wallet to pay gas, even when sending USDC/USDT.');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Send BNB (native) payment on BSC — wagmi v2 auto-prompts chain switch to 56
   * @param {string} toAddress - Recipient address
   * @param {string} amountBnb - Amount in BNB
   */
  const sendBnbPayment = async (toAddress, amountBnb) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      console.log('Sending BNB payment:', { from: address, to: toAddress, amount: amountBnb });

      // Explicitly switch to BSC before sending
      await switchChainAsync({ chainId: bsc.id });

      const hash = await sendTransactionAsync({
        to: toAddress,
        value: parseEther(amountBnb),
      });

      console.log('BNB transaction sent:', hash);

      if (hash) {
        toast.success(`Transaction sent! Hash: ${hash.slice(0, 10)}...`, { duration: 6000, icon: '✅' });
      } else {
        toast.success('Transaction submitted successfully!', { duration: 6000, icon: '✅' });
      }

      return hash;
    } catch (error) {
      console.error('BNB payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds') || error.message?.includes('exceeds the balance')) {
        toast.error('Insufficient BNB for this payment including gas fees.');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Send BEP-20 token payment (USDC/USDT on BSC) — auto-prompts chain switch to 56
   * @param {string} contractAddress - BEP-20 token contract
   * @param {string} toAddress - Recipient address
   * @param {string} amountWei - Amount in token's smallest unit (18 decimals on BSC)
   */
  const sendBnbTokenPayment = async (contractAddress, toAddress, amountWei) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      const data = encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [toAddress, BigInt(amountWei)]
      });

      console.log('Sending BEP-20 token payment:', { contractAddress, toAddress, amountWei });

      // Explicitly switch to BSC before sending
      await switchChainAsync({ chainId: bsc.id });

      const hash = await sendTransactionAsync({
        to: contractAddress,
        data,
        value: BigInt(0),
      });

      console.log('BEP-20 token transaction sent:', hash);

      if (hash) {
        toast.success(`Transaction sent! Hash: ${hash.slice(0, 10)}...`, { duration: 6000, icon: '✅' });
      } else {
        toast.success('Transaction submitted successfully!', { duration: 6000, icon: '✅' });
      }

      return hash;
    } catch (error) {
      console.error('BEP-20 token payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds') || error.message?.includes('exceeds the balance')) {
        toast.error('Insufficient BNB for gas fees. You need BNB to pay gas even when sending USDC/USDT.');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Send a raw transaction with arbitrary calldata.
   * Used by the Ethereum splitter contract calls where the backend
   * returns pre-encoded { to, value, data } parameters.
   *
   * @param {{ to: string, value: bigint, data: string }} params
   * @returns {Promise<string>} transaction hash
   */
  const sendRawTransaction = async ({ to, value = BigInt(0), data = '0x' }) => {
    try {
      if (!isConnected) {
        toast.error('Please connect your wallet first');
        await connectWallet();
        throw new Error('Wallet not connected');
      }

      const hash = await sendTransactionAsync({ to, value: BigInt(value), data });

      if (hash) {
        toast.success(`Transaction sent! ${hash.slice(0, 10)}...`, { duration: 6000, icon: '✅' });
      }

      return hash;
    } catch (error) {
      console.error('Raw transaction error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds')) {
        toast.error('Insufficient ETH for gas fees');
      } else {
        toast.error(`Transaction failed: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  /**
   * Send a BNB Smart Chain transaction with arbitrary calldata.
   * Switches to BSC first (same pattern as sendBnbPayment), then sends
   * without specifying chainId — avoids viem's "chain: undefined" error.
   *
   * @param {{ to: string, value: bigint, data: string }} params
   * @returns {Promise<string>} transaction hash
   */
  const sendBnbContractTx = async ({ to, value = BigInt(0), data = '0x' }) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      await connectWallet();
      throw new Error('Wallet not connected');
    }

    await switchChainAsync({ chainId: bsc.id });

    const hash = await sendTransactionAsync({ to, value, data });
    return hash;
  };

  /**
   * Disconnect wallet
   */
  const disconnectWallet = () => {
    disconnect();
    toast.success('Wallet disconnected');
  };

  return {
    // State
    address,
    isConnected,
    isPending,
    txHash,
    error,

    // Actions
    connectWallet,
    sendPayment,
    sendTokenPayment,
    sendRawTransaction,
    sendBnbPayment,
    sendBnbTokenPayment,
    sendBnbContractTx,
    disconnectWallet,
  };
};
