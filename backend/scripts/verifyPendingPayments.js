#!/usr/bin/env node

/**
 * Manual Payment Verification Script
 * Use this when RPC rate limits prevent auto-detection
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const paymentService = require('../services/paymentService');
const { logger } = require('../utils/logger');

const prisma = new PrismaClient();

async function verifyPendingPayments() {
  try {
    console.log('🔍 Fetching pending payments...\n');

    // Get pending payments from last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const pendingPayments = await prisma.payment.findMany({
      where: {
        status: 'PENDING',
        createdAt: {
          gte: oneDayAgo
        }
      },
      select: {
        id: true,
        userId: true,
        amount: true,
        currency: true,
        network: true,
        reference: true,
        label: true,
        createdAt: true,
        recipientAddress: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (pendingPayments.length === 0) {
      console.log('✅ No pending payments found!');
      return;
    }

    console.log(`Found ${pendingPayments.length} pending payment(s)\n`);
    console.log('Verifying each payment...\n');

    let verified = 0;
    let notFound = 0;
    let errors = 0;

    for (const payment of pendingPayments) {
      console.log(`\n📋 Payment ID: ${payment.id}`);
      console.log(`   Amount: ${payment.amount} ${payment.currency}`);
      console.log(`   Label: ${payment.label}`);
      console.log(`   Age: ${Math.round((Date.now() - payment.createdAt.getTime()) / 60000)} minutes`);

      try {
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));

        const result = await paymentService.findTransactionByReference({
          network: payment.network || 'solana',
          reference: payment.reference,
          recipient: payment.recipientAddress,
          amount: payment.amount,
          token: payment.currency
        });

        if (result.found && result.signature) {
          console.log(`   ✅ FOUND! Signature: ${result.signature.substring(0, 20)}...`);

          // Update payment status
          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: 'COMPLETED',
              transactionSignature: result.signature,
              verifiedAt: new Date()
            }
          });

          // Check if this is a credit purchase
          if (payment.label && payment.label.includes('AURAS Pay Credits')) {
            const creditsMatch = payment.label.match(/(\d+)\s+credits/);
            if (creditsMatch) {
              const credits = parseInt(creditsMatch[1]);

              await prisma.$transaction(async (tx) => {
                await tx.user.update({
                  where: { id: payment.userId },
                  data: {
                    transactionCredits: {
                      increment: credits
                    }
                  }
                });

                await tx.transaction.create({
                  data: {
                    userId: payment.userId,
                    creditsAdded: credits,
                    amountPaid: payment.amount,
                    paymentMethod: 'CRYPTO_AURAS_PAY',
                    status: 'COMPLETED'
                  }
                });
              });

              console.log(`   💰 Added ${credits} credits to user account`);
            }
          }

          verified++;
        } else {
          console.log(`   ⏳ Not found on blockchain yet`);
          notFound++;
        }

      } catch (error) {
        console.log(`   ❌ Error: ${error.message}`);
        errors++;
      }
    }

    console.log('\n\n=== Summary ===');
    console.log(`✅ Verified and completed: ${verified}`);
    console.log(`⏳ Not found yet: ${notFound}`);
    console.log(`❌ Errors: ${errors}`);
    console.log(`📊 Total checked: ${pendingPayments.length}`);

    if (verified > 0) {
      console.log('\n🎉 Successfully verified and credited payments!');
    }

    if (errors > 0) {
      console.log('\n⚠️  Some errors occurred. This is likely due to RPC rate limits.');
      console.log('💡 Consider upgrading to a premium RPC provider (Helius, Alchemy)');
    }

  } catch (error) {
    console.error('Fatal error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
verifyPendingPayments()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
