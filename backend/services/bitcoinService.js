const bitcoin = require('bitcoinjs-lib');
const ecc = require('tiny-secp256k1');
const QRCode = require('qrcode');
const axios = require('axios');
const { logger } = require('../utils/logger');

// Initialize ECC library for Taproot (bc1p) address support
bitcoin.initEccLib(ecc);

class BitcoinService {
  constructor() {
    // Use testnet for development, mainnet for production
    this.network = process.env.NODE_ENV === 'production' 
      ? bitcoin.networks.bitcoin 
      : bitcoin.networks.testnet;
    
    // API endpoints for blockchain data
    this.apiEndpoint = process.env.NODE_ENV === 'production'
      ? 'https://blockstream.info/api'
      : 'https://blockstream.info/testnet/api';
    
    this.supportedTokens = {
      BTC: {
        symbol: 'BTC',
        name: 'Bitcoin',
        decimals: 8,
        network: this.network.messagePrefix
      }
    };
  }

  /**
   * Create a Bitcoin payment request
   */
  async createPaymentRequest({
    recipient,
    amount,
    label,
    message,
    memo
  }) {
    try {
      if (!this.isValidAddress(recipient)) {
        throw new Error('Invalid Bitcoin address');
      }

      // Convert amount to satoshis
      const amountSatoshis = Math.round(amount * 100000000);
      
      // Create Bitcoin URI
      const uri = this.createBitcoinURI({
        address: recipient,
        amount: amount,
        label: label || 'AURAS Pay',
        message: message || 'Payment via AURAS Pay'
      });

      // Generate QR code
      const qrCode = await this.generateQRCode(uri);

      // Generate a unique reference for tracking
      const reference = this.generateReference();

      return {
        url: uri,
        qrCode,
        reference,
        amount: amount,
        amountSatoshis,
        token: this.supportedTokens.BTC,
        recipient: recipient,
        network: this.network.messagePrefix
      };
    } catch (error) {
      logger.error('Error creating Bitcoin payment request:', error);
      throw error;
    }
  }

  /**
   * Create Bitcoin URI according to BIP21
   */
  createBitcoinURI({ address, amount, label, message }) {
    let uri = `bitcoin:${address}`;
    const params = [];

    if (amount) {
      params.push(`amount=${amount}`);
    }
    if (label) {
      params.push(`label=${encodeURIComponent(label)}`);
    }
    if (message) {
      params.push(`message=${encodeURIComponent(message)}`);
    }

    if (params.length > 0) {
      uri += '?' + params.join('&');
    }

    return uri;
  }

  /**
   * Generate a unique reference for payment tracking
   */
  generateReference() {
    return 'btc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Generate QR code for Bitcoin URI
   */
  async generateQRCode(uri) {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(uri, {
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
      logger.error('Error generating Bitcoin QR code:', error);
      throw error;
    }
  }

  /**
   * Verify a Bitcoin payment transaction
   */
  async verifyPayment({
    txHash,
    recipient,
    amount,
    reference
  }) {
    try {
      // Get transaction details from blockchain API
      const response = await axios.get(`${this.apiEndpoint}/tx/${txHash}`);
      const transaction = response.data;

      if (!transaction) {
        return { verified: false, error: 'Transaction not found' };
      }

      // Check if transaction is confirmed
      if (!transaction.status.confirmed) {
        return { verified: false, error: 'Transaction not confirmed yet' };
      }

      // Verify recipient and amount
      const expectedAmountSatoshis = Math.round(amount * 100000000);
      let foundOutput = false;

      for (const output of transaction.vout) {
        if (output.scriptpubkey_address === recipient && 
            output.value >= expectedAmountSatoshis) {
          foundOutput = true;
          break;
        }
      }

      if (!foundOutput) {
        return { verified: false, error: 'Payment amount or recipient mismatch' };
      }

      return {
        verified: true,
        amount: amount,
        txHash,
        confirmations: transaction.status.block_height ? 
          await this.getConfirmations(transaction.status.block_height) : 0,
        blockTime: transaction.status.block_time
      };
    } catch (error) {
      logger.error('Error verifying Bitcoin payment:', error);
      return { verified: false, error: error.message };
    }
  }

  /**
   * Get number of confirmations for a block
   */
  async getConfirmations(blockHeight) {
    try {
      const response = await axios.get(`${this.apiEndpoint}/blocks/tip/height`);
      const currentHeight = response.data;
      return currentHeight - blockHeight + 1;
    } catch (error) {
      logger.error('Error getting confirmations:', error);
      return 0;
    }
  }

  /**
   * Validate Bitcoin address
   * Accepts both mainnet and testnet addresses regardless of current network
   */
  isValidAddress(address) {
    try {
      // Try mainnet first
      bitcoin.address.toOutputScript(address, bitcoin.networks.bitcoin);
      return true;
    } catch {
      try {
        // Try testnet if mainnet fails
        bitcoin.address.toOutputScript(address, bitcoin.networks.testnet);
        return true;
      } catch {
        return false;
      }
    }
  }

  /**
   * Get supported tokens
   */
  getSupportedTokens() {
    return Object.values(this.supportedTokens);
  }

  /**
   * Get address balance
   */
  async getBalance(address) {
    try {
      if (!this.isValidAddress(address)) {
        throw new Error('Invalid Bitcoin address');
      }

      const response = await axios.get(`${this.apiEndpoint}/address/${address}`);
      const addressInfo = response.data;

      return {
        balance: addressInfo.chain_stats.funded_txo_sum / 100000000, // Convert to BTC
        unconfirmed: addressInfo.mempool_stats.funded_txo_sum / 100000000,
        token: 'BTC'
      };
    } catch (error) {
      logger.error('Error getting Bitcoin balance:', error);
      throw error;
    }
  }
}

module.exports = new BitcoinService();
