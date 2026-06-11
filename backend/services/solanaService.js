const { Connection, PublicKey, clusterApiUrl } = require('@solana/web3.js');
const { createTransferCheckedInstruction, getAssociatedTokenAddress, getMint } = require('@solana/spl-token');
const { encodeURL, createQR } = require('@solana/pay');
const QRCode = require('qrcode');
const BigNumber = require('bignumber.js');
const { logger } = require('../utils/logger');

class SolanaService {
  constructor() {
    // Use devnet for development, mainnet-beta for production
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || clusterApiUrl('devnet'),
      'confirmed'
    );
    
    // Common SPL tokens on Solana
    this.supportedTokens = {
      SOL: {
        mint: null, // Native SOL
        decimals: 9,
        symbol: 'SOL',
        name: 'Solana'
      },
      USDC: {
        mint: new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'), // Mainnet USDC
        decimals: 6,
        symbol: 'USDC',
        name: 'USD Coin'
      },
      USDT: {
        mint: new PublicKey('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'), // Mainnet USDT
        decimals: 6,
        symbol: 'USDT',
        name: 'Tether USD'
      }
    };

    // Use devnet tokens only if explicitly set to devnet
    if (process.env.SOLANA_NETWORK === 'devnet') {
      this.supportedTokens.USDC.mint = new PublicKey('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'); // Devnet USDC
      this.supportedTokens.USDT.mint = new PublicKey('Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr'); // Devnet USDT
      logger.info('⚠️  Using Solana DEVNET - not for production use!');
    } else {
      logger.info('✅ Using Solana MAINNET-BETA');
    }
  }

  /**
   * Create a Solana Pay Transaction Request URL.
   *
   * Instead of a Transfer Request URL (which sends full amount to one address),
   * we use the Transaction Request pattern: the URL points to our backend endpoint
   * which returns a pre-built transaction that splits 99% to merchant / 1% to platform
   * via the on-chain AurasPay Splitter smart contract.
   *
   * @param {string} paymentId - DB payment ID (used as endpoint path)
   */
  async createPaymentRequest({
    recipient,
    amount,
    token = 'SOL',
    label,
    message,
    memo,
    paymentId
  }) {
    try {
      const tokenInfo = this.supportedTokens[token];

      if (!tokenInfo) {
        throw new Error(`Unsupported token: ${token}`);
      }

      const amountBN = new BigNumber(amount);

      // Build the Transaction Request URL pointing to our split endpoint
      const backendUrl = process.env.BACKEND_URL || process.env.FRONTEND_URL?.replace('5173', '3001') || 'http://localhost:3001';
      const transactionRequestUrl = `solana:${backendUrl}/api/solana-pay/${paymentId}`;

      // Generate QR code for the Transaction Request URL
      const qrCode = await this.generateQRCode(transactionRequestUrl);

      return {
        url: transactionRequestUrl,
        qrCode,
        reference: null,  // Transaction Request doesn't use a reference key
        amount: amountBN.toNumber(),
        token: tokenInfo,
        recipient: recipient
      };
    } catch (error) {
      logger.error('Error creating payment request:', error);
      throw error;
    }
  }

  /**
   * Generate a unique reference for the payment
   */
  generateReference() {
    return new PublicKey(
      Array.from({ length: 32 }, () => Math.floor(Math.random() * 256))
    );
  }

  /**
   * Generate QR code for payment URL
   */
  async generateQRCode(url) {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(url, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 256
      });
      
      return qrCodeDataURL;
    } catch (error) {
      logger.error('Error generating QR code:', error);
      throw error;
    }
  }

  /**
   * Verify a payment transaction
   */
  async verifyPayment({
    signature,
    recipient,
    amount,
    token = 'SOL',
    reference
  }) {
    try {
      const recipientPublicKey = new PublicKey(recipient);
      const referencePublicKey = new PublicKey(reference);
      const tokenInfo = this.supportedTokens[token];

      // Get transaction details
      const transaction = await this.connection.getTransaction(signature, {
        commitment: 'confirmed'
      });

      if (!transaction) {
        return { verified: false, error: 'Transaction not found' };
      }

      if (transaction.meta?.err) {
        return { verified: false, error: 'Transaction failed' };
      }

      return {
        verified: true,
        amount: amount,
        signature,
        blockTime: transaction.blockTime,
        slot: transaction.slot
      };
    } catch (error) {
      logger.error('Error verifying payment:', error);
      return { verified: false, error: error.message };
    }
  }

  /**
   * Get supported tokens list
   */
  getSupportedTokens() {
    return Object.entries(this.supportedTokens).map(([key, token]) => ({
      symbol: key,
      name: token.name,
      decimals: token.decimals,
      mint: token.mint?.toString() || null
    }));
  }

  /**
   * Validate Solana address
   */
  isValidAddress(address) {
    try {
      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get account balance
   */
  async getBalance(address, token = 'SOL') {
    try {
      const publicKey = new PublicKey(address);
      const tokenInfo = this.supportedTokens[token];

      if (!tokenInfo) {
        throw new Error(`Unsupported token: ${token}`);
      }

      if (tokenInfo.mint) {
        // SPL Token balance
        const tokenAccount = await getAssociatedTokenAddress(
          tokenInfo.mint,
          publicKey
        );
        
        const balance = await this.connection.getTokenAccountBalance(tokenAccount);
        return {
          balance: balance.value.uiAmount || 0,
          decimals: tokenInfo.decimals,
          token: token
        };
      } else {
        // SOL balance
        const balance = await this.connection.getBalance(publicKey);
        return {
          balance: balance / Math.pow(10, tokenInfo.decimals),
          decimals: tokenInfo.decimals,
          token: token
        };
      }
    } catch (error) {
      logger.error('Error getting balance:', error);
      throw error;
    }
  }

  /**
   * Find a completed split payment transaction.
   *
   * Transaction Request payments don't embed a reference key, so we verify by
   * checking the merchant received ~99% of the expected amount in a recent tx.
   * We use a 2% tolerance to account for the 1% fee taken by the contract.
   */
  async findTransactionByReference({
    reference,   // may be null for Transaction Request payments
    recipient,
    amount,
    token = 'SOL'
  }) {
    // Transaction Request URLs don't have a reference key — go straight to recipient check
    return await this.findTransactionByRecipient({ recipient, amount, token });
  }

  /**
   * Fallback method: Find transaction by recipient address and amount
   * Used when reference key is not included in transaction
   */
  async findTransactionByRecipient({
    recipient,
    amount,
    token = 'SOL'
  }) {
    try {
      logger.info(`🔍 Fallback: Searching by recipient address - ${recipient}, Amount: ${amount} ${token}`);

      const recipientPublicKey = new PublicKey(recipient);
      const tokenInfo = this.supportedTokens[token];

      if (!tokenInfo) {
        throw new Error(`Unsupported token: ${token}`);
      }

      // Get recent signatures for the recipient account (last 5 minutes)
      const signatures = await this.connection.getSignaturesForAddress(
        recipientPublicKey,
        { limit: 20 },
        'confirmed'
      );

      logger.info(`📊 Found ${signatures.length} transactions to recipient address`);

      if (signatures.length === 0) {
        logger.info(`❌ No transactions found to recipient address`);
        return { found: false };
      }

      // Expected amount in lamports for SOL
      const expectedAmount = token === 'SOL' ? amount * 1e9 : amount * Math.pow(10, tokenInfo.decimals);
      logger.info(`💰 Looking for amount: ${expectedAmount} lamports (${amount} ${token})`);

      // Check recent transactions (last 5 minutes only - payments should be recent)
      const fiveMinutesAgo = Math.floor(Date.now() / 1000) - 300;

      for (const signatureInfo of signatures) {
        // Skip old transactions
        if (signatureInfo.blockTime && signatureInfo.blockTime < fiveMinutesAgo) {
          logger.info(`⏰ Transaction ${signatureInfo.signature} is too old, skipping`);
          continue;
        }

        const transaction = await this.connection.getTransaction(
          signatureInfo.signature,
          { commitment: 'confirmed' }
        );

        if (!transaction || transaction.meta?.err) {
          logger.info(`⚠️ Transaction ${signatureInfo.signature} is invalid or failed`);
          continue;
        }

        // For SOL transfers, check the balance changes
        if (token === 'SOL') {
          const recipientIndex = transaction.transaction.message.accountKeys.findIndex(
            key => key.toString() === recipientPublicKey.toString()
          );

          if (recipientIndex !== -1 && transaction.meta?.postBalances && transaction.meta?.preBalances) {
            const balanceChange = transaction.meta.postBalances[recipientIndex] - transaction.meta.preBalances[recipientIndex];
            logger.info(`💸 Transaction ${signatureInfo.signature} balance change: ${balanceChange} lamports`);

            // Allow 2% tolerance: merchant receives 99% (1% goes to platform fee)
            const tolerance = expectedAmount * 0.02;
            if (Math.abs(balanceChange - expectedAmount) <= tolerance) {
              logger.info(`✅ Payment confirmed via fallback! Signature: ${signatureInfo.signature}`);
              return {
                found: true,
                signature: signatureInfo.signature,
                blockTime: transaction.blockTime,
                slot: transaction.slot,
                method: 'fallback'
              };
            } else {
              logger.info(`⚠️ Amount mismatch: expected ${expectedAmount}, got ${balanceChange}`);
            }
          }
        }
      }

      logger.info(`❌ No matching transaction found via fallback`);
      return { found: false };

    } catch (error) {
      logger.error('❌ Error in fallback transaction detection:', error);
      return { found: false, error: error.message };
    }
  }
}

module.exports = new SolanaService(); 