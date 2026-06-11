#!/usr/bin/env node

/**
 * Export Production Data Script
 * 
 * This script exports all users, payments, and transactions from your current production database
 * to JSON files for migration to the new version.
 * 
 * Usage: node exportProductionData.js [output-directory]
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function exportProductionData() {
  try {
    const outputDir = process.argv[2] || './production-export';
    
    // Create output directory
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    console.log('🚀 Starting production data export...');
    console.log(`📁 Output directory: ${path.resolve(outputDir)}`);
    
    // Export users with all related data
    console.log('\n👥 Exporting users...');
    const users = await prisma.user.findMany({
      include: {
        payments: true,
        transactions: true
      }
    });
    
    fs.writeFileSync(
      path.join(outputDir, 'users_complete.json'), 
      JSON.stringify(users, null, 2)
    );
    
    // Export users only (for quick reference)
    const usersOnly = users.map(user => ({
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      walletAddress: user.walletAddress,
      apiKey: user.apiKey,
      transactionCredits: user.transactionCredits,
      isAdmin: user.isAdmin || false,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
    
    fs.writeFileSync(
      path.join(outputDir, 'users_only.json'), 
      JSON.stringify(usersOnly, null, 2)
    );
    
    // Export payments separately
    console.log('💰 Exporting payments...');
    const payments = await prisma.payment.findMany();
    fs.writeFileSync(
      path.join(outputDir, 'payments.json'), 
      JSON.stringify(payments, null, 2)
    );
    
    // Export transactions separately
    console.log('💳 Exporting transactions...');
    const transactions = await prisma.transaction.findMany();
    fs.writeFileSync(
      path.join(outputDir, 'transactions.json'), 
      JSON.stringify(transactions, null, 2)
    );
    
    // Create summary report
    const summary = {
      exportDate: new Date().toISOString(),
      totalUsers: users.length,
      totalPayments: payments.length,
      totalTransactions: transactions.length,
      adminUsers: users.filter(u => u.isAdmin).length,
      activeUsers: users.filter(u => u.status === 'ACTIVE').length,
      totalCredits: users.reduce((sum, u) => sum + (u.transactionCredits || 0), 0),
      userBreakdown: {
        withWallets: users.filter(u => u.walletAddress).length,
        withPayments: users.filter(u => u.payments && u.payments.length > 0).length,
        withTransactions: users.filter(u => u.transactions && u.transactions.length > 0).length
      }
    };
    
    fs.writeFileSync(
      path.join(outputDir, 'export_summary.json'), 
      JSON.stringify(summary, null, 2)
    );
    
    // Create migration verification file
    const verification = {
      schemaVersion: 'pre-migration',
      expectedFields: {
        users: ['id', 'email', 'passwordHash', 'walletAddress', 'apiKey', 'transactionCredits', 'status'],
        payments: ['id', 'userId', 'amount', 'currency', 'label', 'message', 'solanaPayUrl', 'status'],
        transactions: ['id', 'userId', 'creditsAdded', 'amountPaid', 'paymentMethod', 'status']
      },
      missingFields: {
        users: ['isAdmin', 'btcAddress', 'ethAddress'],
        payments: ['network', 'webhookUrl', 'createdViaApi'],
        transactions: []
      }
    };
    
    fs.writeFileSync(
      path.join(outputDir, 'migration_verification.json'), 
      JSON.stringify(verification, null, 2)
    );
    
    console.log('\n✅ Export completed successfully!');
    console.log('\n📊 Export Summary:');
    console.log(`👥 Users: ${summary.totalUsers}`);
    console.log(`💰 Payments: ${summary.totalPayments}`);
    console.log(`💳 Transactions: ${summary.totalTransactions}`);
    console.log(`👨‍💼 Admin users: ${summary.adminUsers}`);
    console.log(`🟢 Active users: ${summary.activeUsers}`);
    console.log(`🪙 Total credits: ${summary.totalCredits}`);
    
    console.log('\n📁 Files created:');
    console.log(`  - users_complete.json (${users.length} users with all data)`);
    console.log(`  - users_only.json (${users.length} users without relations)`);
    console.log(`  - payments.json (${payments.length} payments)`);
    console.log(`  - transactions.json (${transactions.length} transactions)`);
    console.log(`  - export_summary.json (migration summary)`);
    console.log(`  - migration_verification.json (schema verification)`);
    
    console.log('\n🔄 Next steps:');
    console.log('1. Copy these files to your new server');
    console.log('2. Run the import script on the new version');
    console.log('3. Verify data integrity');
    
  } catch (error) {
    console.error('❌ Export failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Handle script execution
if (require.main === module) {
  exportProductionData();
}

module.exports = { exportProductionData };
