
const express = require('express');
const {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  clusterApiUrl,
} = require('@solana/web3.js');
const {
  getOrCreateAssociatedTokenAccount,
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
  createTransferInstruction,
} = require('@solana/spl-token');
const anchor = require('@coral-xyz/anchor');
const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');
const idl = require('../idl/auras_pay_splitter.json');

const router = express.Router();
const prisma = new PrismaClient();

// ─── Constants ───────────────────────────────────────────────────────────────

const PLATFORM_FEE_WALLET = new PublicKey(
  process.env.PLATFORM_FEE_WALLET || 'HmKAcbKZMuZgsDwdZDGYHKNxiRJ9aCMbzydTEmyZqMtB'
);

const PROGRAM_ID = new PublicKey(
  process.env.SOLANA_PROGRAM_ID || '2c2Qv6eTQ43tWHEnwmMwByjWUJoneAoUh2yY9zPghyx7'
);

const connection = new Connection(
  process.env.SOLANA_RPC_URL || clusterApiUrl('devnet'),
  'confirmed'
);

// USDC / USDT mint addresses (devnet or mainnet depending on env)
const USDC_MINT = new PublicKey(
  process.env.SOLANA_NETWORK === 'devnet'
    ? '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
    : 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
);

const USDT_MINT = new PublicKey(
  process.env.SOLANA_NETWORK === 'devnet'
    ? 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr'
    : 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'
);

const MINT_FOR_CURRENCY = { USDC: USDC_MINT, USDT: USDT_MINT };
const TOKEN_DECIMALS = { USDC: 6, USDT: 6 };

// ─── Anchor program helper ────────────────────────────────────────────────────

function getProgram() {
  // Read-only provider — no wallet needed for building unsigned transactions
  const provider = new anchor.AnchorProvider(
    connection,
    // Dummy wallet (we never sign server-side)
    { publicKey: PublicKey.default, signTransaction: async (tx) => tx, signAllTransactions: async (txs) => txs },
    { commitment: 'confirmed' }
  );
  return new anchor.Program(idl, provider);
}

// ─── GET /api/solana-pay/:paymentId ──────────────────────────────────────────

router.get('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const payment = await prisma.payments.findUnique({
      where: { id: paymentId },
      select: { id: true, label: true, status: true },
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is ${payment.status}` });
    }

    // Wallet UI shows this label and icon before the user approves
    res.json({
      label: payment.label || 'AURAS Pay',
      icon: `${process.env.BACKEND_URL || ''}/logo.png`,
    });
  } catch (error) {
    logger.error('Solana Pay GET error:', error);
    res.status(500).json({ error: 'Failed to get payment info' });
  }
});

// ─── POST /api/solana-pay/:paymentId ─────────────────────────────────────────

router.post('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { account } = req.body;

    if (!account) {
      return res.status(400).json({ error: 'Missing account (payer public key)' });
    }

    let payerPubkey;
    try {
      payerPubkey = new PublicKey(account);
    } catch {
      return res.status(400).json({ error: 'Invalid account public key' });
    }

    // Fetch payment by UUID (QR scan) or publicId (WalletConnect frontend)
    const payment = await prisma.payments.findFirst({
      where: { OR: [{ id: paymentId }, { public_id: paymentId }] },
      select: {
        id: true,
        amount: true,
        currency: true,
        network: true,
        recipient_address: true,
        status: true,
        label: true,
      },
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'PENDING') {
      return res.status(410).json({ error: `Payment is already ${payment.status}` });
    }

    if (payment.network !== 'solana') {
      return res.status(400).json({ error: 'This endpoint only handles Solana payments' });
    }

    const merchantPubkey = new PublicKey(payment.recipient_address);
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');

    let tx;

    if (payment.currency === 'SOL') {
      tx = await buildSolSplitTx(payerPubkey, merchantPubkey, payment.amount, blockhash);
    } else if (payment.currency === 'USDC' || payment.currency === 'USDT') {
      tx = await buildTokenSplitTx(
        payerPubkey,
        merchantPubkey,
        payment.amount,
        payment.currency,
        blockhash
      );
    } else {
      return res.status(400).json({ error: `Unsupported currency: ${payment.currency}` });
    }

    // Serialize unsigned — wallet fills feePayer and signs
    const serialized = tx.serialize({ requireAllSignatures: false, verifySignatures: false });
    const base64Tx = serialized.toString('base64');

    logger.info(`Solana Pay TX built for payment ${paymentId}: ${payment.amount} ${payment.currency} → ${payment.recipient_address}`);

    res.json({
      transaction: base64Tx,
      message: `${payment.label} — includes 1% AURAS Pay fee`,
    });
  } catch (error) {
    logger.error('Solana Pay POST error:', error);
    res.status(500).json({ error: 'Failed to build payment transaction' });
  }
});

// ─── SOL split transaction builder ───────────────────────────────────────────

async function buildSolSplitTx(payerPubkey, merchantPubkey, amountSol, blockhash) {
  const program = getProgram();

  const totalLamports = BigInt(Math.round(amountSol * LAMPORTS_PER_SOL));
  const platformFee = totalLamports / BigInt(100);        // integer division = floor
  const merchantAmount = totalLamports - platformFee;

  const tx = await program.methods
    .splitPayment(new anchor.BN(totalLamports.toString()))
    .accounts({
      payer: payerPubkey,
      merchant: merchantPubkey,
      platform: PLATFORM_FEE_WALLET,
      systemProgram: SystemProgram.programId,
    })
    .transaction();

  tx.recentBlockhash = blockhash;
  tx.feePayer = payerPubkey;

  logger.info(`SOL split: ${totalLamports} lamports → ${merchantAmount} merchant + ${platformFee} platform`);
  return tx;
}

// ─── SPL token split transaction builder ─────────────────────────────────────

async function buildTokenSplitTx(payerPubkey, merchantPubkey, amount, currency, blockhash) {
  const program = getProgram();
  const mint = MINT_FOR_CURRENCY[currency];
  const decimals = TOKEN_DECIMALS[currency];

  const totalUnits = BigInt(Math.round(amount * Math.pow(10, decimals)));
  const platformFee = totalUnits / BigInt(100);
  const merchantAmount = totalUnits - platformFee;

  // Derive ATAs
  const payerAta = getAssociatedTokenAddressSync(mint, payerPubkey);
  const merchantAta = getAssociatedTokenAddressSync(mint, merchantPubkey);
  const platformAta = getAssociatedTokenAddressSync(mint, PLATFORM_FEE_WALLET);

  const tx = await program.methods
    .splitTokenPayment(new anchor.BN(totalUnits.toString()))
    .accounts({
      payer: payerPubkey,
      payerAta,
      merchantAta,
      platformAta,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .transaction();

  // If merchant ATA doesn't exist, prepend creation instruction
  const merchantAtaInfo = await connection.getAccountInfo(merchantAta);
  if (!merchantAtaInfo) {
    const createAtaIx = createAssociatedTokenAccountInstruction(
      payerPubkey,    // payer of creation fee
      merchantAta,
      merchantPubkey,
      mint
    );
    tx.instructions.unshift(createAtaIx);
  }

  tx.recentBlockhash = blockhash;
  tx.feePayer = payerPubkey;

  logger.info(`${currency} split: ${totalUnits} units → ${merchantAmount} merchant + ${platformFee} platform`);
  return tx;
}

module.exports = router;
