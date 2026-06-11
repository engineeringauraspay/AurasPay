
const express  = require('express');
const { ethers } = require('ethers');
const { PrismaClient } = require('@prisma/client');
const fs       = require('fs');
const path     = require('path');
const { logger } = require('../utils/logger');

const router = express.Router();
const prisma = new PrismaClient();

// ─── Load ABI ─────────────────────────────────────────────────────────────────

const ABI_PATH = path.join(__dirname, '../abi/AurasPaySplitter.json');

function loadAbi() {
  if (!fs.existsSync(ABI_PATH)) {
    throw new Error(
      'backend/abi/AurasPaySplitter.json not found. ' +
      'Deploy the contract first: cd ethereum && npm run deploy:sepolia'
    );
  }
  return JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SPLITTER_CONTRACT = process.env.ETH_SPLITTER_CONTRACT || '';
const PLATFORM_WALLET   = process.env.ETH_PLATFORM_WALLET   || '';
const ETH_NETWORK       = process.env.ETH_NETWORK           || 'holesky';

// Chain IDs
const CHAIN_IDS = { mainnet: 1, holesky: 17000, sepolia: 11155111 };
const CHAIN_ID  = CHAIN_IDS[ETH_NETWORK] || 11155111;

// Token addresses (mainnet vs testnets)
const TOKEN_ADDRESSES = {
  mainnet: {
    USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7'
  },
  holesky: {
    USDC: process.env.ETH_USDC_ADDRESS || '',
    USDT: process.env.ETH_USDT_ADDRESS || ''
  },
  sepolia: {
    USDC: process.env.ETH_USDC_ADDRESS || '',
    USDT: process.env.ETH_USDT_ADDRESS || ''
  }
};

const TOKEN_DECIMALS = { USDC: 6, USDT: 6, ETH: 18 };

// Minimal ERC-20 ABI — only approve() needed for the frontend tx
const ERC20_APPROVE_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)'
];

// ─── ABI interface (lazy-loaded) ──────────────────────────────────────────────

let _iface = null;
function getSplitterInterface() {
  if (!_iface) {
    const artifact = loadAbi();
    _iface = new ethers.Interface(artifact.abi);
  }
  return _iface;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTokenAddress(currency) {
  const addresses = TOKEN_ADDRESSES[ETH_NETWORK] || TOKEN_ADDRESSES.holesky;
  return addresses[currency] || '';
}

// Truncate a decimal string to at most `decimals` places so ethers.parseUnits
// never throws "too many decimals for format" on floating-point amounts.
function truncateDecimals(amount, decimals) {
  const str = Number(amount).toString();
  const dot = str.indexOf('.');
  if (dot === -1) return str;
  return str.slice(0, dot + decimals + 1);
}

// ─── GET /api/ethereum-pay/:paymentId ────────────────────────────────────────

router.get('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;

    const payment = await prisma.payments.findFirst({
      where: { public_id: paymentId },
      select: { id: true, label: true, status: true }
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    res.json({
      label: payment.label || 'AURAS Pay',
      icon: `${process.env.BACKEND_URL || ''}/logo.png`
    });
  } catch (error) {
    logger.error('Ethereum Pay GET error:', error);
    res.status(500).json({ error: 'Failed to get payment info' });
  }
});

// ─── POST /api/ethereum-pay/:paymentId ───────────────────────────────────────

router.post('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { account }   = req.body;  // customer's wallet address (from MetaMask)

    if (!account) {
      return res.status(400).json({ error: 'Missing account (customer wallet address)' });
    }

    if (!ethers.isAddress(account)) {
      return res.status(400).json({ error: 'Invalid account address' });
    }

    if (!SPLITTER_CONTRACT || !ethers.isAddress(SPLITTER_CONTRACT)) {
      return res.status(500).json({
        error: 'ETH_SPLITTER_CONTRACT not configured. Deploy the contract first.'
      });
    }

    // Fetch payment from DB
    const payment = await prisma.payments.findFirst({
      where: { public_id: paymentId },
      select: {
        id: true,
        amount: true,
        currency: true,
        network: true,
        recipient_address: true,
        status: true,
        label: true
      }
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is already ${payment.status}` });
    }

    if (payment.network !== 'ethereum') {
      return res.status(400).json({ error: 'This endpoint only handles Ethereum payments' });
    }

    if (!payment.recipient_address || !ethers.isAddress(payment.recipient_address)) {
      return res.status(400).json({ error: 'Invalid merchant address on payment record' });
    }

    const merchant  = payment.recipient_address;
    const currency  = payment.currency; // 'ETH', 'USDC', or 'USDT'
    const iface     = getSplitterInterface();

    // ── ETH payment: single transaction ────────────────────────────────────
    if (currency === 'ETH') {
      const amountWei = ethers.parseEther(truncateDecimals(payment.amount, 18));

      // Encode splitPayment(address merchant)
      const data = iface.encodeFunctionData('splitPayment', [merchant]);

      logger.info(
        `ETH Pay TX built for payment ${paymentId}: ` +
        `${payment.amount} ETH → ${merchant} (splitter: ${SPLITTER_CONTRACT})`
      );

      return res.json({
        currency: 'ETH',
        requiresApproval: false,
        message: `${payment.label} — includes 1% AURAS Pay fee`,
        transaction: {
          to:      SPLITTER_CONTRACT,
          value:   amountWei.toString(),
          data,
          chainId: CHAIN_ID,
          gas:     '100000'  // splitPayment: 2 ETH transfers + contract logic
        }
      });
    }

    // ── ERC-20 payment (USDC / USDT): two transactions ─────────────────────
    if (currency === 'USDC' || currency === 'USDT') {
      const decimals    = TOKEN_DECIMALS[currency];
      const tokenAddr   = getTokenAddress(currency);

      if (!tokenAddr) {
        return res.status(500).json({
          error: `${currency} token address not configured for network ${ETH_NETWORK}. ` +
                 `Set ETH_USDC_ADDRESS / ETH_USDT_ADDRESS in .env.`
        });
      }

      const amountUnits = ethers.parseUnits(truncateDecimals(payment.amount, decimals), decimals);

      // Step 1 — approve the splitter contract to spend customer's tokens
      const erc20Iface   = new ethers.Interface(ERC20_APPROVE_ABI);
      const approveData  = erc20Iface.encodeFunctionData('approve', [
        SPLITTER_CONTRACT,
        amountUnits.toString()
      ]);

      // Step 2 — call splitTokenPayment(token, merchant, amount)
      const splitData = iface.encodeFunctionData('splitTokenPayment', [
        tokenAddr,
        merchant,
        amountUnits.toString()
      ]);

      logger.info(
        `${currency} Pay TX built for payment ${paymentId}: ` +
        `${payment.amount} ${currency} → ${merchant}`
      );

      return res.json({
        currency,
        requiresApproval: true,
        message: `${payment.label} — includes 1% AURAS Pay fee`,
        steps: [
          {
            step:    'approve',
            to:      tokenAddr,
            value:   '0',
            data:    approveData,
            chainId: CHAIN_ID,
            gas:     '80000'   // standard ERC-20 approve
          },
          {
            step:    'split',
            to:      SPLITTER_CONTRACT,
            value:   '0',
            data:    splitData,
            chainId: CHAIN_ID,
            gas:     '250000'  // splitTokenPayment: transferFrom + 2 transfers (~210k actual)
          }
        ]
      });
    }

    return res.status(400).json({ error: `Unsupported currency: ${currency}` });

  } catch (error) {
    logger.error('Ethereum Pay POST error:', error);
    res.status(500).json({ error: 'Failed to build payment transaction' });
  }
});

module.exports = router;
