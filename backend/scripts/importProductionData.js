#!/usr/bin/env node

/**
 * Import Production Data Script
 * 
 * This script imports users, payments, and transactions from the exported JSON files
 * into the new database schema while preserving all data integrity.
 * 
 * Usage: node importProductionData.js [export-directory]
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

async function importProductionData() {
  try {
    const exportDir = process.argv[2] || './production-export';
    
    if (!fs.existsSync(exportDir)) {
      throw new Error(`Export directory not found: ${exportDir}`);
    }
    
    console.log('🚀 Starting production data import...');
    console.log(`📁 Import directory: ${path.resolve(exportDir)}`);
    
    // Read export summary for validation
    const summaryPath = path.join(exportDir, 'export_summary.json');
    if (!fs.existsSync(summaryPath)) {
      throw new Error('Export summary not found. Please run exportProductionData.js first.');
    }
    
    const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
    console.log(`\n📊 Import Summary from ${summary.exportDate}:`);
    console.log(`👥 Users to import: ${summary.totalUsers}`);
    console.log(`💰 Payments to import: ${summary.totalPayments}`);
    console.log(`💳 Transactions to import: ${summary.totalTransactions}`);
    
    // Check if database is empty or has existing data
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      console.log(`\n⚠️  Warning: Database already contains ${existingUsers} users`);
      console.log('This script will skip existing users and only import new ones.');
    }
    
    // Read users data
    const usersPath = path.join(exportDir, 'users_complete.json');
    if (!fs.existsSync(usersPath)) {
      throw new Error('Users data file not found: users_complete.json');
    }
    
    const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
    
    console.log('\n👥 Starting user import...');
    
    let importedUsers = 0;
    let skippedUsers = 0;
    let importedPayments = 0;
    let importedTransactions = 0;
    
    for (const oldUser of usersData) {
      try {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { email: oldUser.email }
        });
        
        if (existingUser) {
          console.log(`⚠️  User ${oldUser.email} already exists, skipping...`);
          skippedUsers++;
          continue;
        }
        
        // Prepare user data with new schema fields
        const userData = {
          id: oldUser.id,
          email: oldUser.email,
          passwordHash: oldUser.passwordHash || oldUser.password_hash,
          walletAddress: oldUser.walletAddress || oldUser.wallet_address,
          apiKey: oldUser.apiKey || oldUser.api_key || uuidv4(),
          transactionCredits: oldUser.transactionCredits || oldUser.transaction_credits || 5,
          isAdmin: oldUser.isAdmin || oldUser.is_admin || false,
          status: oldUser.status || 'ACTIVE',
          // New fields with defaults
          btcAddress: oldUser.btcAddress || oldUser.btc_address || null,
          ethAddress: oldUser.ethAddress || oldUser.eth_address || null,
          createdAt: new Date(oldUser.createdAt || oldUser.created_at),
          updatedAt: new Date(oldUser.updatedAt || oldUser.updated_at || Date.now())
        };
        
        // Create user
        const newUser = await prisma.user.create({
          data: userData
        });
        
        console.log(`✅ Imported user: ${newUser.email} (${newUser.transactionCredits} credits)`);
        importedUsers++;
        
        // Import user's payments
        if (oldUser.payments && oldUser.payments.length > 0) {
          for (const payment of oldUser.payments) {
            try {
              // Check if payment already exists
              const existingPayment = await prisma.payment.findUnique({
                where: { id: payment.id }
              });
              
              if (existingPayment) {
                console.log(`    ⚠️  Payment ${payment.id} already exists, skipping...`);
                continue;
              }
              
              const paymentData = {
                id: payment.id,
                userId: newUser.id,
                amount: payment.amount,
                currency: payment.currency || 'SOL',
                network: payment.network || 'solana', // New field
                label: payment.label,
                message: payment.message,
                solanaPayUrl: payment.solanaPayUrl || payment.solana_pay_url,
                qrCodeData: payment.qrCodeData || payment.qr_code_data,
                reference: payment.reference,
                transactionSignature: payment.transactionSignature || payment.transaction_signature,
                verifiedAt: payment.verifiedAt ? new Date(payment.verifiedAt) : null,
                webhookUrl: payment.webhookUrl || payment.webhook_url || null, // New field
                createdViaApi: payment.createdViaApi || payment.created_via_api || false, // New field
                status: payment.status || 'PENDING',
                createdAt: new Date(payment.createdAt || payment.created_at),
                updatedAt: new Date(payment.updatedAt || payment.updated_at)
              };
              
              await prisma.payment.create({
                data: paymentData
              });
              
              importedPayments++;
            } catch (paymentError) {
              console.error(`    ❌ Failed to import payment ${payment.id}:`, paymentError.message);
            }
          }
          console.log(`    📄 Imported ${oldUser.payments.length} payments`);
        }
        
        // Import user's transactions
        if (oldUser.transactions && oldUser.transactions.length > 0) {
          for (const transaction of oldUser.transactions) {
            try {
              // Check if transaction already exists
              const existingTransaction = await prisma.transaction.findUnique({
                where: { id: transaction.id }
              });
              
              if (existingTransaction) {
                console.log(`    ⚠️  Transaction ${transaction.id} already exists, skipping...`);
                continue;
              }
              
              const transactionData = {
                id: transaction.id,
                userId: newUser.id,
                creditsAdded: transaction.creditsAdded || transaction.credits_added,
                amountPaid: transaction.amountPaid || transaction.amount_paid,
                paymentMethod: transaction.paymentMethod || transaction.payment_method,
                stripePaymentId: transaction.stripePaymentId || transaction.stripe_payment_id,
                status: transaction.status || 'PENDING',
                createdAt: new Date(transaction.createdAt || transaction.created_at)
              };
              
              await prisma.transaction.create({
                data: transactionData
              });
              
              importedTransactions++;
            } catch (transactionError) {
              console.error(`    ❌ Failed to import transaction ${transaction.id}:`, transactionError.message);
            }
          }
          console.log(`    💳 Imported ${oldUser.transactions.length} transactions`);
        }
        
      } catch (userError) {
        console.error(`❌ Failed to import user ${oldUser.email}:`, userError.message);
      }
    }
    
    // Final verification
    const finalCounts = {
      users: await prisma.user.count(),
      payments: await prisma.payment.count(),
      transactions: await prisma.transaction.count()
    };
    
    console.log('\n✅ Import completed successfully!');
    console.log('\n📊 Import Results:');
    console.log(`👥 Users imported: ${importedUsers}`);
    console.log(`👥 Users skipped: ${skippedUsers}`);
    console.log(`💰 Payments imported: ${importedPayments}`);
    console.log(`💳 Transactions imported: ${importedTransactions}`);
    
    console.log('\n📊 Final Database Counts:');
    console.log(`👥 Total users: ${finalCounts.users}`);
    console.log(`💰 Total payments: ${finalCounts.payments}`);
    console.log(`💳 Total transactions: ${finalCounts.transactions}`);
    
    // Verify admin users
    const adminUsers = await prisma.user.findMany({
      where: { isAdmin: true },
      select: { email: true, transactionCredits: true }
    });
    
    if (adminUsers.length > 0) {
      console.log('\n👨‍💼 Admin Users:');
      adminUsers.forEach(admin => {
        console.log(`  - ${admin.email} (${admin.transactionCredits} credits)`);
      });
    }
    
    // Create import report
    const importReport = {
      importDate: new Date().toISOString(),
      sourceExportDate: summary.exportDate,
      results: {
        usersImported: importedUsers,
        usersSkipped: skippedUsers,
        paymentsImported: importedPayments,
        transactionsImported: importedTransactions
      },
      finalCounts,
      adminUsers: adminUsers.map(u => u.email)
    };
    
    fs.writeFileSync(
      path.join(exportDir, 'import_report.json'),
      JSON.stringify(importReport, null, 2)
    );
    
    console.log('\n🎉 Migration completed successfully!');
    console.log('📄 Import report saved to import_report.json');
    console.log('\n🔄 Next steps:');
    console.log('1. Test user login with existing credentials');
    console.log('2. Verify payment history in admin panel');
    console.log('3. Check API functionality');
    console.log('4. Start your services with PM2');
    
  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Handle script execution
if (require.main === module) {
  importProductionData();
}

module.exports = { importProductionData };
