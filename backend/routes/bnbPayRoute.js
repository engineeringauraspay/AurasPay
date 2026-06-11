
const express    = require('express');
const { ethers } = require('ethers');
const { PrismaClient } = require('@prisma/client');
const fs         = require('fs');
const path       = require('path');
const { logger } = require('../utils/logger');
const bnbService = require('../services/bnbService');

const router = express.Router();
const prisma = new PrismaClient();

// ─── Load ABI ─────────────────────────────────────────────────────────────────

const ABI_PATH = path.join(__dirname, '../abi/AurasPaySplitterBNB.json');

let _iface = null;
function getSplitterInterface() {
  if (!_iface) {
    if (!fs.existsSync(ABI_PATH)) {
      throw new Error(
        'backend/abi/AurasPaySplitterBNB.json not found. ' +
        'Deploy the contract first: cd bnb && npm run deploy:mainnet'
      );
    }
    const artifact = JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
    _iface = new ethers.Interface(artifact.abi);
  }
  return _iface;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SPLITTER_CONTRACT = process.env.BNB_SPLITTER_CONTRACT || '';
const BNB_NETWORK       = process.env.BNB_NETWORK           || 'mainnet';
const CHAIN_ID          = BNB_NETWORK === 'mainnet' ? 56 : 97;

// BSC token addresses — 18 decimals (unlike Ethereum's 6)
const TOKEN_ADDRESSES = {
  mainnet: {
    USDT: '0x55d398326f99059fF775485246999027B3197955',
    USDC: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d'
  },
  testnet: {
    USDT: '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd',
    USDC: '0x64544969ed7EBf5f083679233325356EbE738930'
  }
};

// BSC USDT/USDC = 18 decimals
const TOKEN_DECIMALS = { BNB: 18, USDT: 18, USDC: 18 };

const ERC20_APPROVE_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)'
];

function getTokenAddress(currency) {
  const addresses = TOKEN_ADDRESSES[BNB_NETWORK] || TOKEN_ADDRESSES.mainnet;
  return addresses[currency] || '';
}

// ─── GET /api/bnb-pay/:paymentId ─────────────────────────────────────────────

router.get('/:paymentId', async (req, res) => {
  try {
    const payment = await prisma.payments.findFirst({
      where:  { public_id: req.params.paymentId },
      select: { id: true, label: true, status: true }
    });

    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    res.json({
      label: payment.label || 'AURAS Pay',
      icon:  `${process.env.BACKEND_URL || ''}/logo.png`
    });
  } catch (error) {
    logger.error('BNB Pay GET error:', error);
    res.status(500).json({ error: 'Failed to get payment info' });
  }
});

// ─── POST /api/bnb-pay/:paymentId ────────────────────────────────────────────

router.post('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { account }   = req.body;

    if (!account) {
      return res.status(400).json({ error: 'Missing account (customer wallet address)' });
    }
    if (!ethers.isAddress(account)) {
      return res.status(400).json({ error: 'Invalid account address' });
    }
    if (!SPLITTER_CONTRACT || !ethers.isAddress(SPLITTER_CONTRACT)) {
      return res.status(500).json({
        error: 'BNB_SPLITTER_CONTRACT not configured. Deploy the contract first.'
      });
    }

    const payment = await prisma.payments.findFirst({
      where:  { public_id: paymentId },
      select: {
        id: true, amount: true, currency: true, network: true,
        recipient_address: true, status: true, label: true
      }
    });

    if (!payment)                    return res.status(404).json({ error: 'Payment not found' });
    if (payment.status !== 'PENDING') return res.status(410).json({ error: `Payment is already ${payment.status}` });
    if (payment.network !== 'bnb')   return res.status(400).json({ error: 'This endpoint only handles BNB payments' });

    if (!payment.recipient_address || !ethers.isAddress(payment.recipient_address)) {
      return res.status(400).json({ error: 'Invalid merchant address on payment record' });
    }

    const merchant  = payment.recipient_address;
    const currency  = payment.currency;
    const iface     = getSplitterInterface();

    // ── BNB native: single transaction ────────────────────────────────────
    if (currency === 'BNB') {
      const amountWei = ethers.parseEther(payment.amount.toString());
      const data      = iface.encodeFunctionData('splitPayment', [merchant]);

      logger.info(
        `BNB Pay TX built for ${paymentId}: ` +
        `${payment.amount} BNB → ${merchant} (splitter: ${SPLITTER_CONTRACT})`
      );

      return res.json({
        currency: 'BNB',
        requiresApproval: false,
        message: `${payment.label} — includes 1% AURAS Pay fee`,
        transaction: {
          to:      SPLITTER_CONTRACT,
          value:   amountWei.toString(),
          data,
          chainId: CHAIN_ID,
          gas:     '100000'
        }
      });
    }

    // ── BEP-20 tokens (USDT / USDC): two transactions ─────────────────────
    if (currency === 'USDT' || currency === 'USDC') {
      const decimals  = TOKEN_DECIMALS[currency];
      const tokenAddr = getTokenAddress(currency);

      if (!tokenAddr) {
        return res.status(500).json({
          error: `${currency} token address not configured for BSC ${BNB_NETWORK}.`
        });
      }

      const amountUnits = ethers.parseUnits(payment.amount.toString(), decimals);

      const erc20Iface  = new ethers.Interface(ERC20_APPROVE_ABI);
      const approveData = erc20Iface.encodeFunctionData('approve', [
        SPLITTER_CONTRACT,
        amountUnits.toString()
      ]);

      const splitData = iface.encodeFunctionData('splitTokenPayment', [
        tokenAddr,
        merchant,
        amountUnits.toString()
      ]);

      logger.info(
        `BNB ${currency} Pay TX built for ${paymentId}: ` +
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
            gas:     '80000'
          },
          {
            step:    'split',
            to:      SPLITTER_CONTRACT,
            value:   '0',
            data:    splitData,
            chainId: CHAIN_ID,
            gas:     '250000'
          }
        ]
      });
    }

    return res.status(400).json({ error: `Unsupported currency for BNB: ${currency}` });

  } catch (error) {
    logger.error('BNB Pay POST error:', error);
    res.status(500).json({ error: 'Failed to build payment transaction' });
  }
});

// ─── POST /api/bnb-pay/:paymentId/confirm ────────────────────────────────────
// Called by the frontend after broadcasting — verifies tx and marks COMPLETED.

router.post('/:paymentId/confirm', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { txHash }    = req.body;

    if (!txHash || typeof txHash !== 'string' || txHash.length < 10) {
      return res.status(400).json({ error: 'Missing or invalid txHash' });
    }

    const payment = await prisma.payments.findFirst({
      where:  { public_id: paymentId },
      select: {
        id: true, amount: true, currency: true,
        network: true, recipient_address: true, status: true
      }
    });

    if (!payment)                  return res.status(404).json({ error: 'Payment not found' });
    if (payment.network !== 'bnb') return res.status(400).json({ error: 'Not a BNB payment' });
    if (payment.status === 'COMPLETED') {
      return res.json({ confirmed: true, status: 'COMPLETED' });
    }
    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    // BSC confirms fast (3s blocks) — retry up to 5 times
    let result = { verified: false };
    for (let attempt = 0; attempt < 5; attempt++) {
      if (attempt > 0) await new Promise(r => setTimeout(r, 2000));
      result = await bnbService.verifySplitPayment({
        txHash,
        merchant: payment.recipient_address,
        amount:   payment.amount,
        currency: payment.currency
      });
      if (result.verified) break;
      logger.info(`BNB confirm attempt ${attempt + 1}/5 for ${paymentId}: ${result.error || 'not verified'}`);
    }

    if (!result.verified) {
      return res.json({ confirmed: false, reason: result.error || 'Transaction not verified yet' });
    }

    await prisma.payments.update({
      where: { id: payment.id },
      data:  { status: 'COMPLETED', transaction_signature: txHash, verified_at: new Date() }
    });

    logger.info(`BNB payment ${paymentId} confirmed via /confirm endpoint (tx: ${txHash})`);
    return res.json({ confirmed: true, status: 'COMPLETED' });

  } catch (error) {
    logger.error('BNB confirm error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

module.exports = router;
