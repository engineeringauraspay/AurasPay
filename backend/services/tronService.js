const { TronWeb } = require('tronweb');
const QRCode = require('qrcode');
const { logger } = require('../utils/logger');

class TronService {
  constructor() {
    this.rpcUrl = process.env.TRON_RPC_URL || 'https://api.trongrid.io';
    this.apiKey = process.env.TRONGRID_API_KEY || null;

    const headers = {};
    if (this.apiKey) {
      headers['TRON-PRO-API-KEY'] = this.apiKey;
    }

    this.tronWeb = new TronWeb({
      fullHost: this.rpcUrl,
      ...(Object.keys(headers).length > 0 && { headers })
    });

    // USDT TRC-20 contract on Tron mainnet
    this.supportedTokens = {
      TRX: {
        symbol: 'TRX',
        name: 'Tron',
        decimals: 6, // 1 TRX = 1,000,000 SUN
        contract: null // native TRX
      },
      USDT: {
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 6,
        contract: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t' // USDT TRC-20 mainnet
      }
    };

    // Minimal TRC-20 ABI for balanceOf
    this.trc20Abi = [
      {
        constant: true,
        inputs: [{ name: 'who', type: 'address' }],
        name: 'balanceOf',
        outputs: [{ name: '', type: 'uint256' }],
        type: 'Function'
      }
    ];
  }

  /**
   * Create a Tron payment request.
   *
   * The returned `url` points to the backend tron-pay endpoint so the frontend
   * can build a contract transaction that routes funds through AurasPaySplitterTron
   * (99% → merchant, 1% → platform).  The QR code encodes the same URL.
   */
  async createPaymentRequest({ recipient, amount, token = 'TRX', label, message, publicId }) {
    try {
      if (!this.isValidAddress(recipient)) {
        throw new Error('Invalid Tron address');
      }

      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) {
        throw new Error(`Unsupported token: ${token}`);
      }

      // Backend Transaction Request URL — the frontend calls POST on this to get
      // the contract tx params, then executes via TronLink.
      const backendUrl  = process.env.BACKEND_URL  || 'http://localhost:3001';
      const frontendUrl = process.env.FRONTEND_URL || 'https://auraspay.com';
      const url         = `${backendUrl}/api/tron-pay/${publicId}`;

      // QR encodes the frontend payment page URL.
      // TronLink's built-in scanner opens HTTPS URLs directly in its DApp browser
      // (injects window.tronWeb), so the user can tap Pay and sign natively there.
      const paymentPageUrl = `${frontendUrl}/pay/${publicId}`;

      const reference = this.generateReference();
      const qrCode    = await this.generateQRCode(paymentPageUrl);

      return {
        url,
        qrCode,
        reference,
        amount:    parseFloat(amount),
        token:     tokenInfo,
        recipient,
        network:   'tron'
      };
    } catch (error) {
      logger.error('Error creating Tron payment request:', error);
      throw error;
    }
  }

  /**
   * Generate a unique reference for payment tracking
   */
  generateReference() {
    return 'trx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Generate QR code for a URI
   */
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
      logger.error('Error generating Tron QR code:', error);
      throw error;
    }
  }

  /**
   * Validate a Tron address (starts with T, 34 chars, Base58)
   */
  isValidAddress(address) {
    try {
      if (!address || typeof address !== 'string') return false;
      if (!address.startsWith('T') || address.length !== 34) return false;
      return this.tronWeb.isAddress(address);
    } catch {
      return false;
    }
  }

  /**
   * Get supported tokens
   */
  getSupportedTokens() {
    return Object.values(this.supportedTokens);
  }

  /**
   * Get balance for an address
   */
  async getBalance(address, token = 'TRX') {
    try {
      if (!this.isValidAddress(address)) {
        throw new Error('Invalid Tron address');
      }

      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) throw new Error(`Unsupported token: ${token}`);

      let balance;
      if (tokenInfo.contract) {
        // TRC-20 balance
        const contract = await this.tronWeb.contract(this.trc20Abi, tokenInfo.contract);
        const raw = await contract.balanceOf(address).call();
        balance = (Number(raw.toString()) / Math.pow(10, tokenInfo.decimals)).toString();
      } else {
        // Native TRX balance
        const sunBalance = await this.tronWeb.trx.getBalance(address);
        balance = this.tronWeb.fromSun(sunBalance);
      }

      return { balance: parseFloat(balance), token, network: 'tron' };
    } catch (error) {
      logger.error('Error getting Tron balance:', error);
      throw error;
    }
  }

  /**
   * Verify a payment transaction by hash.
   *
   * Handles two paths:
   *   1. Contract-based (AurasPaySplitterTron) — TriggerSmartContract tx that
   *      routes TRX or USDT through the splitter.  Merchant receives ~99%.
   *   2. Legacy direct transfer — TransferContract / plain TRC-20 transfer
   *      (kept for backward compatibility with any pre-contract payments).
   */
  async verifyPayment({ txHash, recipient, amount, token = 'TRX' }) {
    try {
      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) return { verified: false, error: `Unsupported token: ${token}` };

      const tx = await this.tronWeb.trx.getTransaction(txHash);
      if (!tx || !tx.ret) return { verified: false, error: 'Transaction not found' };
      if (tx.ret[0]?.contractRet !== 'SUCCESS') {
        return { verified: false, error: 'Transaction failed on-chain' };
      }

      const txInfo       = await this.tronWeb.trx.getTransactionInfo(txHash);
      const contractType = tx.raw_data?.contract?.[0]?.type;
      const splitter     = (process.env.TRON_SPLITTER_CONTRACT || '').toLowerCase();
      const expectedAmt  = parseFloat(amount);

      let verified = false;

      // ── Path 1: Contract call (TriggerSmartContract) ──────────────────────
      if (contractType === 'TriggerSmartContract') {
        if (!tokenInfo.contract) {
          // TRX split — merchant received via internal transaction from the contract
          const internals = txInfo.internal_transactions || [];
          const recipientHex = this.tronWeb.address.toHex(recipient).toLowerCase();

          for (const itx of internals) {
            // Each internal tx has a callValueInfo array with {callValue, tokenId}
            const callValues = itx.callValueInfo || [];
            const trxEntry   = callValues.find(e => !e.tokenId || e.tokenId === '_');
            if (!trxEntry) continue;

            const toAddr = (itx.to_address || '').toLowerCase();
            const trxAmt = (trxEntry.callValue || 0) / 1_000_000;

            if (toAddr === recipientHex && trxAmt >= expectedAmt * 0.98) {
              verified = true;
              break;
            }
          }
        } else {
          // USDT split — merchant received via Transfer event from the token contract
          const logs          = txInfo.log || [];
          const transferTopic = 'ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

          for (const log of logs) {
            if (!log.topics || log.topics[0] !== transferTopic) continue;
            if (log.topics.length < 3) continue;

            // topics[2] = recipient address (padded hex, no 0x prefix, 64 chars)
            const toHex    = '41' + log.topics[2].slice(24);
            const toAddr   = this.tronWeb.address.fromHex(toHex);
            const rawAmt   = parseInt(log.data, 16);
            const tokenAmt = rawAmt / Math.pow(10, tokenInfo.decimals);

            if (
              toAddr.toLowerCase() === recipient.toLowerCase() &&
              tokenAmt >= expectedAmt * 0.98
            ) {
              verified = true;
              break;
            }
          }
        }
      }

      // ── Path 2: Legacy direct transfer (no contract) ─────────────────────
      if (!verified) {
        if (!tokenInfo.contract && contractType === 'TransferContract') {
          const value    = tx.raw_data?.contract?.[0]?.parameter?.value;
          const toAddr   = this.tronWeb.address.fromHex(value?.to_address || '');
          const trxAmt   = (value?.amount || 0) / 1_000_000;
          verified =
            toAddr.toLowerCase() === recipient.toLowerCase() &&
            trxAmt >= expectedAmt * 0.99;
        }

        if (tokenInfo.contract && contractType === 'TriggerSmartContract') {
          // Already checked via logs above — no extra path needed
        }
      }

      if (!verified) return { verified: false, error: 'Amount or recipient mismatch' };

      return {
        verified: true,
        amount:      expectedAmt,
        txHash,
        blockNumber: txInfo.blockNumber,
        blockTime:   txInfo.blockTimeStamp
      };
    } catch (error) {
      logger.error('Error verifying Tron payment:', error);
      return { verified: false, error: error.message };
    }
  }

  /**
   * Find transaction by reference (for payment monitor)
   * Searches recent incoming transactions to recipient matching the expected amount
   */
  async findTransactionByReference({ reference, recipient, amount, token = 'TRX' }) {
    try {
      if (!this.isValidAddress(recipient)) {
        logger.warn(`Tron findTx: invalid recipient ${recipient}`);
        return { found: false, error: 'Invalid recipient address' };
      }

      const tokenInfo = this.supportedTokens[token];
      if (!tokenInfo) return { found: false };

      const expectedAmount = parseFloat(amount);
      const tolerance = expectedAmount * 0.01; // 1% tolerance
      const cutoffTime = Date.now() - 20 * 60 * 1000; // last 20 minutes

      if (tokenInfo.contract) {
        // Search TRC-20 transfers via TronGrid REST API
        const url = `${this.rpcUrl}/v1/accounts/${recipient}/transactions/trc20?limit=50&contract_address=${tokenInfo.contract}&only_to=true`;
        const headers = { 'Content-Type': 'application/json' };
        if (this.apiKey) headers['TRON-PRO-API-KEY'] = this.apiKey;

        logger.info(`Tron findTx USDT: GET ${url}`);
        const response = await fetch(url, { headers });
        if (!response.ok) {
          const body = await response.text().catch(() => '');
          logger.warn(`Tron findTx USDT: HTTP ${response.status} — ${body.slice(0, 200)}`);
          return { found: false };
        }

        const data = await response.json();
        const txList = data.data || [];
        logger.info(`Tron findTx USDT: ${txList.length} tx(s) returned, expecting ${expectedAmount} USDT`);

        for (const tx of txList) {
          const txTime = tx.block_timestamp;
          if (txTime < cutoffTime) break;

          const rawValue = parseFloat(tx.value || 0);
          const transferredAmount = rawValue / Math.pow(10, tokenInfo.decimals);

          if (Math.abs(transferredAmount - expectedAmount) <= tolerance) {
            return { found: true, signature: tx.transaction_id };
          }
        }
      } else {
        // TRX goes through the splitter contract (TriggerSmartContract).
        // Search transactions TO the splitter contract and match by callValue.
        const splitterAddress = process.env.TRON_SPLITTER_CONTRACT || '';
        const searchAddress   = splitterAddress || recipient; // fallback to recipient for direct transfers

        const url = `${this.rpcUrl}/v1/accounts/${searchAddress}/transactions?limit=50&only_to=true&only_confirmed=true`;
        const headers = { 'Content-Type': 'application/json' };
        if (this.apiKey) headers['TRON-PRO-API-KEY'] = this.apiKey;

        logger.info(`Tron findTx TRX: GET ${url} (splitter=${!!splitterAddress})`);
        const response = await fetch(url, { headers });
        if (!response.ok) {
          const body = await response.text().catch(() => '');
          logger.warn(`Tron findTx TRX: HTTP ${response.status} — ${body.slice(0, 200)}`);
          return { found: false };
        }

        const data = await response.json();
        const txList = data.data || [];
        logger.info(`Tron findTx TRX: ${txList.length} tx(s) returned, expecting ${expectedAmount} TRX`);

        for (const tx of txList) {
          const txTime = tx.block_timestamp;
          if (txTime < cutoffTime) break;

          const contract   = tx.raw_data?.contract?.[0];
          const isSuccess  = tx.ret?.[0]?.contractRet === 'SUCCESS';
          if (!isSuccess) continue;

          // Splitter path: TriggerSmartContract with callValue = payment amount
          if (contract?.type === 'TriggerSmartContract') {
            const callValue = contract.parameter?.value?.call_value || 0;
            const trxAmount = callValue / 1_000_000;
            logger.info(`Tron findTx TRX: tx ${tx.txID} — TriggerSmartContract callValue=${trxAmount} TRX`);
            if (Math.abs(trxAmount - expectedAmount) <= tolerance) {
              return { found: true, signature: tx.txID };
            }
          }

          // Direct transfer fallback (TransferContract)
          if (contract?.type === 'TransferContract') {
            const sunAmount = contract.parameter?.value?.amount || 0;
            const trxAmount = sunAmount / 1_000_000;
            logger.info(`Tron findTx TRX: tx ${tx.txID} — TransferContract ${trxAmount} TRX`);
            if (Math.abs(trxAmount - expectedAmount) <= tolerance) {
              return { found: true, signature: tx.txID };
            }
          }
        }
      }

      return { found: false };
    } catch (error) {
      logger.error('Error finding Tron transaction:', error);
      return { found: false, error: error.message };
    }
  }
}

module.exports = new TronService();
