const { ethers } = require('ethers');
const QRCode = require('qrcode');
const fs   = require('fs');
const path = require('path');
const { logger } = require('../utils/logger');

function truncateDecimals(amount, decimals) {
  const str = Number(amount).toString();
  const dot = str.indexOf('.');
  if (dot === -1) return str;
  return str.slice(0, dot + decimals + 1);
}

// ─── ABI (lazy-loaded after contract is deployed) ─────────────────────────────

const ABI_PATH = path.join(__dirname, '../abi/AurasPaySplitter.json');

function loadSplitterAbi() {
  if (!fs.existsSync(ABI_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
  } catch {
    return null;
  }
}

// ─── EthereumService ─────────────────────────────────────────────────────────

class EthereumService {
  constructor() {
    // Network: 'holesky' for testing, 'mainnet' for production
    this.networkName = process.env.ETH_NETWORK || 'holesky';

    this.rpcUrl = process.env.ETH_RPC_URL ||
      (this.networkName === 'mainnet'
        ? 'https://eth-mainnet.g.alchemy.com/v2/your-api-key'
        : 'https://rpc.holesky.ethpandaops.io');

    this.provider = new ethers.JsonRpcProvider(this.rpcUrl);

    // Platform + splitter config (set after contract is deployed)
    this.splitterAddress = process.env.ETH_SPLITTER_CONTRACT || '';
    this.platformWallet  = process.env.ETH_PLATFORM_WALLET   || '';

    // Supported tokens
    this.supportedTokens = {
      ETH: {
        symbol: 'ETH',
        name: 'Ethereum',
        decimals: 18,
        address: null
      },
      USDC: {
        symbol: 'USDC',
        name: 'USD Coin',
        decimals: 6,
        address: this.networkName === 'mainnet'
          ? '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
          : (process.env.ETH_USDC_ADDRESS || '')
      },
      USDT: {
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 6,
        address: this.networkName === 'mainnet'
          ? '0xdAC17F958D2ee523a2206206994597C13D831ec7'
          : (process.env.ETH_USDT_ADDRESS || '')
      }
    };

    // ERC-20 ABI (read-only methods + events used for verification)
    this.erc20Abi = [
      'function transfer(address to, uint256 amount) returns (bool)',
      'function balanceOf(address owner) view returns (uint256)',
      'function decimals() view returns (uint8)',
      'function symbol() view returns (string)'
    ];

    if (this.networkName === 'mainnet') {
      logger.info('✅ EthereumService: using MAINNET');
    } else {
      logger.info(`⚠️  EthereumService: using ${this.networkName.toUpperCase()} (testnet)`);
    }
  }

  // ─── createPaymentRequest ──────────────────────────────────────────────────

  /**
   * Build a payment request URL + QR code for an Ethereum payment.
   *
   * Instead of an EIP-681 URI (which sends directly to the merchant and bypasses
   * the splitter), we use a Transaction Request URL pointing to our backend
   * endpoint — the same pattern used by solanaService for Solana Pay.
   *
   * The QR code encodes: https://api.auraspay.com/api/ethereum-pay/:paymentId
   * When scanned on mobile MetaMask, it opens in the in-app browser and the
   * wagmi frontend handles wallet connection + tx signing.
   */
  async createPaymentRequest({ recipient, amount, token = 'ETH', label, message, paymentId, publicId }) {
    try {
      if (!this.isValidAddress(recipient)) {
        throw new Error('Invalid Ethereum address');
      }

      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) throw new Error(`Unsupported token: ${token}`);

      const CHAIN_IDS  = { mainnet: 1, sepolia: 11155111, holesky: 17000 };
      const chainId    = CHAIN_IDS[this.networkName] || 11155111;
      const backendUrl  = process.env.BACKEND_URL  || 'http://localhost:3001';
      const frontendUrl = process.env.FRONTEND_URL || 'https://auraspay.com';

      // Internal URL used by the payment monitor
      const url = `${backendUrl}/api/ethereum-pay/${paymentId}`;

      // QR code:
      // - ETH: EIP-681 URI so MetaMask/Trust Wallet open directly when scanned
      // - ERC-20: MetaMask deep link opens payment page inside MetaMask's in-app browser
      //   (two-step approve+split can't fit in one EIP-681 URI)
      let qrUrl;
      if (token === 'ETH' && this.splitterAddress) {
        const weiAmount = BigInt(Math.round(parseFloat(amount) * 1e18)).toString();
        qrUrl = `ethereum:${this.splitterAddress}@${chainId}/splitPayment?address=${recipient}&value=${weiAmount}`;
      } else {
        const paymentPagePath = `auraspay.com/pay/${publicId}`;
        qrUrl = `https://metamask.app.link/dapp/${paymentPagePath}`;
      }

      const qrCode    = await this.generateQRCode(qrUrl);
      const reference = this.generateReference();

      return {
        url,
        qrCode,
        reference,
        amount: parseFloat(amount),
        token: tokenInfo,
        recipient,
        network: this.networkName
      };
    } catch (error) {
      logger.error('Error creating Ethereum payment request:', error);
      throw error;
    }
  }

  // ─── verifySplitPayment ────────────────────────────────────────────────────

  /**
   * Verify a completed split payment by reading the PaymentSplit /
   * TokenPaymentSplit event from the transaction receipt.
   *
   * Called by the payment monitor after it detects a tx hash.
   */
  async verifySplitPayment({ txHash, merchant, amount, currency = 'ETH' }) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (!receipt) return { verified: false, error: 'Transaction not found' };
      if (receipt.status !== 1) return { verified: false, error: 'Transaction failed on-chain' };

      const artifact = loadSplitterAbi();
      if (!artifact) return { verified: false, error: 'Contract ABI not loaded — deploy contract first' };

      const iface = new ethers.Interface(artifact.abi);
      const tokenInfo = this.supportedTokens[currency];

      const expectedAmount = ethers.parseUnits(truncateDecimals(amount, tokenInfo.decimals), tokenInfo.decimals);
      const tolerance      = (expectedAmount * 2n) / 100n; // 2% tolerance

      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog({ topics: log.topics, data: log.data });
          if (!parsed) continue;

          if (parsed.name === 'PaymentSplit' && currency === 'ETH') {
            const merchantMatch = parsed.args.merchant.toLowerCase() === merchant.toLowerCase();
            const amountMatch   = parsed.args.totalAmount >= expectedAmount - tolerance;
            if (merchantMatch && amountMatch) {
              return {
                verified: true,
                merchantAmount: ethers.formatEther(parsed.args.merchantAmount),
                platformAmount: ethers.formatEther(parsed.args.platformAmount),
                blockNumber: receipt.blockNumber,
                txHash
              };
            }
          }

          if (parsed.name === 'TokenPaymentSplit' && (currency === 'USDC' || currency === 'USDT')) {
            const merchantMatch = parsed.args.merchant.toLowerCase() === merchant.toLowerCase();
            const amountMatch   = parsed.args.totalAmount >= expectedAmount - tolerance;
            if (merchantMatch && amountMatch) {
              return {
                verified: true,
                merchantAmount: ethers.formatUnits(parsed.args.merchantAmount, tokenInfo.decimals),
                platformAmount: ethers.formatUnits(parsed.args.platformAmount, tokenInfo.decimals),
                blockNumber: receipt.blockNumber,
                txHash
              };
            }
          }
        } catch {
          // log not from our contract — skip
        }
      }

      return { verified: false, error: 'No matching PaymentSplit event found in receipt' };
    } catch (error) {
      logger.error('Error verifying split payment:', error);
      return { verified: false, error: error.message };
    }
  }

  // ─── findTransactionByReference ───────────────────────────────────────────

  /**
   * Scan recent blocks for a PaymentSplit / TokenPaymentSplit event matching
   * the merchant address and expected amount.
   *
   * Called by paymentMonitor.js every 30 s for all PENDING Ethereum payments.
   * Returns { found, signature } — same shape as solanaService.findTransactionByReference
   * so paymentMonitor needs no changes.
   */
  async findTransactionByReference({ recipient, amount, token = 'ETH' }) {
    try {
      const artifact = loadSplitterAbi();
      if (!artifact || !this.splitterAddress) {
        logger.warn('EthereumService: splitter ABI or contract address not available — skipping ETH monitor check');
        return { found: false };
      }

      const iface     = new ethers.Interface(artifact.abi);
      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) return { found: false };

      const expectedAmount = ethers.parseUnits(truncateDecimals(amount, tokenInfo.decimals), tokenInfo.decimals);
      const tolerance      = (expectedAmount * 2n) / 100n; // 2%

      // Look back ~500 blocks (~100 minutes at 12s block time)
      const latestBlock = await this.provider.getBlockNumber();
      const fromBlock   = Math.max(0, latestBlock - 500);

      const eventName = token === 'ETH' ? 'PaymentSplit' : 'TokenPaymentSplit';
      const eventTopic = iface.getEvent(eventName).topicHash;

      // Filter logs from the splitter contract for events in the last 50 blocks
      const logs = await this.provider.getLogs({
        address:   this.splitterAddress,
        topics:    [eventTopic],
        fromBlock,
        toBlock:   latestBlock
      });

      logger.info(`ETH monitor: found ${logs.length} ${eventName} event(s) in last 500 blocks`);

      for (const log of logs) {
        try {
          const parsed = iface.parseLog({ topics: log.topics, data: log.data });
          if (!parsed) continue;

          const merchantMatch = parsed.args.merchant.toLowerCase() === recipient.toLowerCase();
          const amountMatch   = parsed.args.totalAmount >= expectedAmount - tolerance;

          if (merchantMatch && amountMatch) {
            logger.info(`✅ ETH payment confirmed! tx: ${log.transactionHash}`);
            return {
              found:     true,
              signature: log.transactionHash  // reuse 'signature' key — paymentMonitor expects this
            };
          }
        } catch {
          // not our event — skip
        }
      }

      return { found: false };
    } catch (error) {
      logger.error('Error in ETH findTransactionByReference:', error);
      return { found: false, error: error.message };
    }
  }

  // ─── verifyPayment (legacy — kept for backwards compat) ──────────────────

  async verifyPayment({ txHash, recipient, amount, token = 'ETH' }) {
    // Delegate to the split-aware verifier
    return this.verifySplitPayment({ txHash, merchant: recipient, amount, currency: token });
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  generateReference() {
    return 'eth_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  async generateQRCode(uri) {
    try {
      return await QRCode.toDataURL(uri, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        color: { dark: '#000000', light: '#FFFFFF' },
        width: 256
      });
    } catch (error) {
      logger.error('Error generating Ethereum QR code:', error);
      throw error;
    }
  }

  isValidAddress(address) {
    try { return ethers.isAddress(address); } catch { return false; }
  }

  getSupportedTokens() {
    return Object.values(this.supportedTokens);
  }

  async getBalance(address, token = 'ETH') {
    try {
      if (!this.isValidAddress(address)) throw new Error('Invalid Ethereum address');
      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) throw new Error(`Unsupported token: ${token}`);

      if (tokenInfo.address) {
        const contract = new ethers.Contract(tokenInfo.address, this.erc20Abi, this.provider);
        const raw = await contract.balanceOf(address);
        return { balance: parseFloat(ethers.formatUnits(raw, tokenInfo.decimals)), token, network: this.networkName };
      } else {
        const raw = await this.provider.getBalance(address);
        return { balance: parseFloat(ethers.formatEther(raw)), token, network: this.networkName };
      }
    } catch (error) {
      logger.error('Error getting Ethereum balance:', error);
      throw error;
    }
  }
}

module.exports = new EthereumService();
