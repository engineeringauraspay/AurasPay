const { ethers } = require('ethers');
const QRCode = require('qrcode');
const fs   = require('fs');
const path = require('path');
const { logger } = require('../utils/logger');

const ABI_PATH = path.join(__dirname, '../abi/AurasPaySplitterBNB.json');

function loadSplitterAbi() {
  if (!fs.existsSync(ABI_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
  } catch {
    return null;
  }
}

class BNBService {
  constructor() {
    this.networkName = process.env.BNB_NETWORK || 'mainnet';

    this.rpcUrl = process.env.BNB_RPC_URL ||
      (this.networkName === 'mainnet'
        ? 'https://bsc-dataseed.binance.org/'
        : 'https://data-seed-prebsc-1-s1.binance.org:8545/');

    this.provider = new ethers.JsonRpcProvider(this.rpcUrl);

    this.splitterAddress = process.env.BNB_SPLITTER_CONTRACT || '';
    this.platformWallet  = process.env.BNB_PLATFORM_WALLET   || '';

    // BSC USDT/USDC use 18 decimals — unlike Ethereum's 6
    this.supportedTokens = {
      BNB: {
        symbol: 'BNB',
        name: 'BNB',
        decimals: 18,
        address: null
      },
      USDT: {
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 18,
        address: this.networkName === 'mainnet'
          ? '0x55d398326f99059fF775485246999027B3197955'
          : '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd'
      },
      USDC: {
        symbol: 'USDC',
        name: 'USD Coin',
        decimals: 18,
        address: this.networkName === 'mainnet'
          ? '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d'
          : '0x64544969ed7EBf5f083679233325356EbE738930'
      }
    };

    this.erc20Abi = [
      'function transfer(address to, uint256 amount) returns (bool)',
      'function balanceOf(address owner) view returns (uint256)',
      'function decimals() view returns (uint8)',
      'function symbol() view returns (string)'
    ];

    if (this.networkName === 'mainnet') {
      logger.info('✅ BNBService: using MAINNET');
    } else {
      logger.info(`⚠️  BNBService: using ${this.networkName.toUpperCase()} (testnet)`);
    }
  }

  // ─── createPaymentRequest ──────────────────────────────────────────────────

  async createPaymentRequest({ recipient, amount, token = 'BNB', label, message, paymentId, publicId }) {
    try {
      if (!this.isValidAddress(recipient)) throw new Error('Invalid BNB address');

      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) throw new Error(`Unsupported token: ${token}`);

      const chainId    = this.networkName === 'mainnet' ? 56 : 97;
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';

      // publicId (pay_xxx) is used so the route can look up by public_id
      const url = `${backendUrl}/api/bnb-pay/${publicId || paymentId}`;

      // QR code: always points to the public payment page.
      // Encoding a raw EIP-681 splitPayment() call in QR fails because MetaMask's
      // scanner sends a plain ETH transfer which hits the contract's receive()
      // fallback and reverts. The payment page uses the splitter correctly for
      // all currencies (BNB, USDT, USDC).
      const frontendUrl = process.env.FRONTEND_URL || 'https://auraspay.com';
      const qrUrl = `${frontendUrl}/pay/${publicId}`;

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
      logger.error('Error creating BNB payment request:', error);
      throw error;
    }
  }

  // ─── verifySplitPayment ────────────────────────────────────────────────────

  async verifySplitPayment({ txHash, merchant, amount, currency = 'BNB' }) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (!receipt) return { verified: false, error: 'Transaction not found' };
      if (receipt.status !== 1) return { verified: false, error: 'Transaction failed on-chain' };

      const artifact = loadSplitterAbi();
      if (!artifact) return { verified: false, error: 'Contract ABI not loaded — deploy contract first' };

      const iface     = new ethers.Interface(artifact.abi);
      const tokenInfo = this.supportedTokens[currency];
      if (!tokenInfo) return { verified: false, error: `Unsupported currency: ${currency}` };

      const expectedAmount = ethers.parseUnits(amount.toString(), tokenInfo.decimals);
      const tolerance      = (expectedAmount * 2n) / 100n;

      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog({ topics: log.topics, data: log.data });
          if (!parsed) continue;

          if (parsed.name === 'PaymentSplit' && currency === 'BNB') {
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
      logger.error('Error verifying BNB split payment:', error);
      return { verified: false, error: error.message };
    }
  }

  // ─── findTransactionByReference ───────────────────────────────────────────

  async findTransactionByReference({ recipient, amount, token = 'BNB' }) {
    try {
      const artifact = loadSplitterAbi();
      if (!artifact || !this.splitterAddress) {
        logger.warn('BNBService: splitter ABI or contract address not available — skipping BNB monitor check');
        return { found: false };
      }

      const iface     = new ethers.Interface(artifact.abi);
      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) return { found: false };

      const expectedAmount = ethers.parseUnits(amount.toString(), tokenInfo.decimals);
      const tolerance      = (expectedAmount * 2n) / 100n;

      // BSC 3s blocks — look back ~500 blocks (~25 min)
      const latestBlock = await this.provider.getBlockNumber();
      const fromBlock   = Math.max(0, latestBlock - 500);

      const eventName  = token === 'BNB' ? 'PaymentSplit' : 'TokenPaymentSplit';
      const eventTopic = iface.getEvent(eventName).topicHash;

      const logs = await this.provider.getLogs({
        address:   this.splitterAddress,
        topics:    [eventTopic],
        fromBlock,
        toBlock:   latestBlock
      });

      logger.info(`BNB monitor: found ${logs.length} ${eventName} event(s) in last 500 blocks`);

      for (const log of logs) {
        try {
          const parsed = iface.parseLog({ topics: log.topics, data: log.data });
          if (!parsed) continue;

          const merchantMatch = parsed.args.merchant.toLowerCase() === recipient.toLowerCase();
          const amountMatch   = parsed.args.totalAmount >= expectedAmount - tolerance;

          if (merchantMatch && amountMatch) {
            logger.info(`✅ BNB payment confirmed! tx: ${log.transactionHash}`);
            return { found: true, signature: log.transactionHash };
          }
        } catch {
          // not our event — skip
        }
      }

      return { found: false };
    } catch (error) {
      logger.error('Error in BNB findTransactionByReference:', error);
      return { found: false, error: error.message };
    }
  }

  // ─── verifyPayment (legacy compat) ────────────────────────────────────────

  async verifyPayment({ txHash, recipient, amount, token = 'BNB' }) {
    return this.verifySplitPayment({ txHash, merchant: recipient, amount, currency: token });
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  generateReference() {
    return 'bnb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
      logger.error('Error generating BNB QR code:', error);
      throw error;
    }
  }

  isValidAddress(address) {
    try { return ethers.isAddress(address); } catch { return false; }
  }

  getSupportedTokens() {
    return Object.values(this.supportedTokens);
  }

  async getBalance(address, token = 'BNB') {
    try {
      if (!this.isValidAddress(address)) throw new Error('Invalid BNB address');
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
      logger.error('Error getting BNB balance:', error);
      throw error;
    }
  }
}

module.exports = new BNBService();
