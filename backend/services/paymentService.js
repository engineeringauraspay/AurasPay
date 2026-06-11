const solanaService = require('./solanaService');
const bitcoinService = require('./bitcoinService');
const ethereumService = require('./ethereumService');
const tronService = require('./tronService');
const bnbService = require('./bnbService');
const { logger } = require('../utils/logger');

class PaymentService {
  constructor() {
    this.services = {
      solana: solanaService,
      bitcoin: bitcoinService,
      ethereum: ethereumService,
      tron: tronService,
      bnb: bnbService
    };

    // Supported networks and their tokens
    this.supportedNetworks = {
      solana: {
        name: 'Solana',
        tokens: ['SOL', 'USDC', 'USDT']
      },
      bitcoin: {
        name: 'Bitcoin',
        tokens: ['BTC']
      },
      ethereum: {
        name: 'Ethereum',
        tokens: ['ETH', 'USDC', 'USDT']
      },
      tron: {
        name: 'Tron',
        tokens: ['TRX', 'USDT']
      },
      bnb: {
        name: 'BNB Smart Chain',
        tokens: ['BNB', 'USDC', 'USDT']
      }
    };
  }

  /**
   * Get the appropriate service for a network
   */
  getService(network) {
    const service = this.services[network.toLowerCase()];
    if (!service) {
      throw new Error(`Unsupported network: ${network}`);
    }
    return service;
  }

  /**
   * Get network for a specific token
   */
  getNetworkForToken(token, preferredNetwork = null) {
    // If preferred network is specified and supports the token, use it
    if (preferredNetwork && this.supportedNetworks[preferredNetwork]?.tokens.includes(token)) {
      return preferredNetwork;
    }

    // Find the first network that supports this token
    for (const [network, info] of Object.entries(this.supportedNetworks)) {
      if (info.tokens.includes(token)) {
        return network;
      }
    }

    throw new Error(`Token ${token} is not supported on any network`);
  }

  /**
   * Create a payment request for any supported network
   */
  async createPaymentRequest({
    network,
    recipient,
    amount,
    token,
    label,
    message,
    memo,
    paymentId,
    publicId
  }) {
    try {
      // Determine network if not specified
      if (!network) {
        network = this.getNetworkForToken(token);
      }

      // Validate network supports the token
      if (!this.supportedNetworks[network]?.tokens.includes(token)) {
        throw new Error(`Token ${token} is not supported on ${network} network`);
      }

      const service = this.getService(network);

      // Create payment request using the appropriate service
      const paymentRequest = await service.createPaymentRequest({
        recipient,
        amount,
        token,
        label,
        message,
        memo,
        paymentId,
        publicId
      });

      // Add network information to the response
      return {
        ...paymentRequest,
        network: network,
        service: network
      };
    } catch (error) {
      logger.error('Error creating payment request:', error);
      throw error;
    }
  }

  /**
   * Verify a payment on any supported network
   */
  async verifyPayment({
    network,
    txHash,
    signature,
    recipient,
    amount,
    token,
    reference
  }) {
    try {
      const service = this.getService(network);
      
      // Use appropriate verification method based on network
      let verificationParams = {
        recipient,
        amount,
        token,
        reference
      };

      if (network === 'solana') {
        verificationParams.signature = signature;
      } else {
        verificationParams.txHash = txHash;
      }

      return await service.verifyPayment(verificationParams);
    } catch (error) {
      logger.error('Error verifying payment:', error);
      throw error;
    }
  }

  /**
   * Validate an address for a specific network
   */
  isValidAddress(address, network) {
    try {
      const service = this.getService(network);
      return service.isValidAddress(address);
    } catch (error) {
      logger.error('Error validating address:', error);
      return false;
    }
  }

  /**
   * Get balance for an address on a specific network
   */
  async getBalance(address, network, token) {
    try {
      const service = this.getService(network);
      return await service.getBalance(address, token);
    } catch (error) {
      logger.error('Error getting balance:', error);
      throw error;
    }
  }

  /**
   * Get all supported tokens across all networks
   */
  getAllSupportedTokens() {
    const tokens = {};
    
    for (const [networkName, service] of Object.entries(this.services)) {
      try {
        const networkTokens = service.getSupportedTokens();
        tokens[networkName] = networkTokens;
      } catch (error) {
        logger.error(`Error getting tokens for ${networkName}:`, error);
        tokens[networkName] = [];
      }
    }

    return tokens;
  }

  /**
   * Get supported networks
   */
  getSupportedNetworks() {
    return this.supportedNetworks;
  }

  /**
   * Get tokens supported by a specific network
   */
  getTokensForNetwork(network) {
    const networkInfo = this.supportedNetworks[network];
    if (!networkInfo) {
      throw new Error(`Unsupported network: ${network}`);
    }
    return networkInfo.tokens;
  }

  /**
   * Check if a token is supported on a network
   */
  isTokenSupportedOnNetwork(token, network) {
    const networkInfo = this.supportedNetworks[network];
    return networkInfo && networkInfo.tokens.includes(token);
  }

  /**
   * Find transaction by reference (for payment monitoring)
   */
  async findTransactionByReference({
    network,
    reference,
    recipient,
    amount,
    token
  }) {
    try {
      const service = this.getService(network);

      // Check if service has findTransactionByReference method
      if (typeof service.findTransactionByReference === 'function') {
        return await service.findTransactionByReference({
          reference,
          recipient,
          amount,
          token
        });
      }

      // Fallback: return not found
      return { found: false };
    } catch (error) {
      logger.error('Error finding transaction by reference:', error);
      return { found: false, error: error.message };
    }
  }
}

module.exports = new PaymentService();
