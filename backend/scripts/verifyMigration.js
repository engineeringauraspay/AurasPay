#!/usr/bin/env node

/**
 * Verify Migration Script
 * 
 * This script verifies that the migration was successful by checking data integrity,
 * user authentication, and system functionality.
 * 
 * Usage: node verifyMigration.js [export-directory]
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function verifyMigration() {
  try {
    const exportDir = process.argv[2] || './production-export';
    
    console.log('🔍 Starting migration verification...');
    console.log(`📁 Checking against export in: ${path.resolve(exportDir)}`);
    
    // Read original export summary
    const summaryPath = path.join(exportDir, 'export_summary.json');
    let originalSummary = null;
    
    if (fs.existsSync(summaryPath)) {
      originalSummary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
      console.log(`\n📊 Original Export (${originalSummary.exportDate}):`);
      console.log(`👥 Original users: ${originalSummary.totalUsers}`);
      console.log(`💰 Original payments: ${originalSummary.totalPayments}`);
      console.log(`💳 Original transactions: ${originalSummary.totalTransactions}`);
    }
    
    // Get current database counts
    console.log('\n🔢 Current Database Counts:');
    const currentCounts = {
      users: await prisma.user.count(),
      payments: await prisma.payment.count(),
      transactions: await prisma.transaction.count(),
      subscriptionPlans: await prisma.subscriptionPlan.count()
    };
    
    console.log(`👥 Current users: ${currentCounts.users}`);
    console.log(`💰 Current payments: ${currentCounts.payments}`);
    console.log(`💳 Current transactions: ${currentCounts.transactions}`);
    console.log(`📋 Subscription plans: ${currentCounts.subscriptionPlans}`);
    
    // Verify schema compliance
    console.log('\n🏗️ Schema Verification:');
    
    // Check if all required fields exist
    const sampleUser = await prisma.user.findFirst();
    if (sampleUser) {
      const requiredUserFields = ['id', 'email', 'passwordHash', 'apiKey', 'transactionCredits', 'isAdmin', 'status'];
      const newUserFields = ['btcAddress', 'ethAddress'];
      
      console.log('✅ User schema fields:');
      requiredUserFields.forEach(field => {
        if (sampleUser.hasOwnProperty(field)) {
          console.log(`  ✅ ${field}: present`);
        } else {
          console.log(`  ❌ ${field}: missing`);
        }
      });
      
      newUserFields.forEach(field => {
        if (sampleUser.hasOwnProperty(field)) {
          console.log(`  ✅ ${field}: present (new field)`);
        } else {
          console.log(`  ⚠️  ${field}: missing (new field)`);
        }
      });
    }
    
    const samplePayment = await prisma.payment.findFirst();
    if (samplePayment) {
      const requiredPaymentFields = ['id', 'userId', 'amount', 'currency', 'network', 'status'];
      const newPaymentFields = ['network', 'webhookUrl', 'createdViaApi'];
      
      console.log('✅ Payment schema fields:');
      requiredPaymentFields.forEach(field => {
        if (samplePayment.hasOwnProperty(field)) {
          console.log(`  ✅ ${field}: present`);
        } else {
          console.log(`  ❌ ${field}: missing`);
        }
      });
    }
    
    // Verify admin users
    console.log('\n👨‍💼 Admin User Verification:');
    const adminUsers = await prisma.user.findMany({
      where: { isAdmin: true },
      select: { 
        email: true, 
        transactionCredits: true, 
        status: true,
        createdAt: true 
      }
    });
    
    if (adminUsers.length === 0) {
      console.log('⚠️  No admin users found! You may need to create one.');
    } else {
      adminUsers.forEach(admin => {
        console.log(`✅ Admin: ${admin.email} (${admin.transactionCredits} credits, ${admin.status})`);
      });
    }
    
    // Verify user authentication (sample test)
    console.log('\n🔐 Authentication Verification:');
    const testUsers = await prisma.user.findMany({
      take: 3,
      select: { 
        email: true, 
        passwordHash: true, 
        apiKey: true,
        transactionCredits: true 
      }
    });
    
    testUsers.forEach(user => {
      console.log(`✅ User: ${user.email}`);
      console.log(`  - Password hash: ${user.passwordHash ? 'present' : 'missing'}`);
      console.log(`  - API key: ${user.apiKey ? 'present' : 'missing'}`);
      console.log(`  - Credits: ${user.transactionCredits}`);
    });
    
    // Verify payment data integrity
    console.log('\n💰 Payment Data Verification:');
    const paymentStats = await prisma.payment.groupBy({
      by: ['status'],
      _count: { status: true }
    });
    
    paymentStats.forEach(stat => {
      console.log(`  ${stat.status}: ${stat._count.status} payments`);
    });
    
    const networkStats = await prisma.payment.groupBy({
      by: ['network'],
      _count: { network: true }
    });
    
    console.log('Network distribution:');
    networkStats.forEach(stat => {
      console.log(`  ${stat.network}: ${stat._count.network} payments`);
    });
    
    // Verify subscription plans
    console.log('\n📋 Subscription Plans Verification:');
    const plans = await prisma.subscriptionPlan.findMany({
      select: { 
        name: true, 
        displayName: true, 
        credits: true, 
        price: true, 
        isActive: true 
      },
      orderBy: { sortOrder: 'asc' }
    });
    
    if (plans.length === 0) {
      console.log('⚠️  No subscription plans found! Run seedSubscriptionPlans.js');
    } else {
      plans.forEach(plan => {
        console.log(`✅ Plan: ${plan.displayName} (${plan.credits} credits, $${plan.price}, ${plan.isActive ? 'active' : 'inactive'})`);
      });
    }
    
    // Verify foreign key relationships
    console.log('\n🔗 Relationship Verification:');
    const orphanedPayments = await prisma.payment.count({
      where: {
        user: null
      }
    });
    
    const orphanedTransactions = await prisma.transaction.count({
      where: {
        user: null
      }
    });
    
    console.log(`Orphaned payments: ${orphanedPayments}`);
    console.log(`Orphaned transactions: ${orphanedTransactions}`);
    
    // Credit distribution analysis
    console.log('\n🪙 Credit Distribution:');
    const creditStats = await prisma.user.aggregate({
      _sum: { transactionCredits: true },
      _avg: { transactionCredits: true },
      _min: { transactionCredits: true },
      _max: { transactionCredits: true }
    });
    
    console.log(`Total credits: ${creditStats._sum.transactionCredits || 0}`);
    console.log(`Average credits per user: ${Math.round(creditStats._avg.transactionCredits || 0)}`);
    console.log(`Min credits: ${creditStats._min.transactionCredits || 0}`);
    console.log(`Max credits: ${creditStats._max.transactionCredits || 0}`);
    
    // Generate verification report
    const verificationReport = {
      verificationDate: new Date().toISOString(),
      originalCounts: originalSummary ? {
        users: originalSummary.totalUsers,
        payments: originalSummary.totalPayments,
        transactions: originalSummary.totalTransactions
      } : null,
      currentCounts,
      adminUsers: adminUsers.length,
      orphanedRecords: {
        payments: orphanedPayments,
        transactions: orphanedTransactions
      },
      creditStats,
      subscriptionPlans: plans.length,
      status: 'completed'
    };
    
    // Determine overall migration status
    let migrationStatus = 'SUCCESS';
    const issues = [];
    
    if (adminUsers.length === 0) {
      issues.push('No admin users found');
    }
    
    if (plans.length === 0) {
      issues.push('No subscription plans found');
    }
    
    if (orphanedPayments > 0 || orphanedTransactions > 0) {
      issues.push('Orphaned records detected');
    }
    
    if (originalSummary && currentCounts.users < originalSummary.totalUsers) {
      issues.push('User count mismatch');
    }
    
    if (issues.length > 0) {
      migrationStatus = 'WARNING';
      verificationReport.issues = issues;
    }
    
    verificationReport.migrationStatus = migrationStatus;
    
    // Save verification report
    if (fs.existsSync(exportDir)) {
      fs.writeFileSync(
        path.join(exportDir, 'verification_report.json'),
        JSON.stringify(verificationReport, null, 2)
      );
    }
    
    console.log('\n📊 Migration Verification Summary:');
    console.log(`Status: ${migrationStatus}`);
    
    if (issues.length > 0) {
      console.log('\n⚠️  Issues found:');
      issues.forEach(issue => console.log(`  - ${issue}`));
    }
    
    console.log('\n🎯 Recommended Next Steps:');
    
    if (migrationStatus === 'SUCCESS') {
      console.log('✅ Migration verification passed!');
      console.log('1. Test user login functionality');
      console.log('2. Test payment creation');
      console.log('3. Verify admin panel access');
      console.log('4. Start production services');
    } else {
      console.log('⚠️  Migration has warnings:');
      if (adminUsers.length === 0) {
        console.log('1. Create admin user: node scripts/createAdmin.js');
      }
      if (plans.length === 0) {
        console.log('2. Seed subscription plans: node scripts/seedSubscriptionPlans.js');
      }
      console.log('3. Review and fix any orphaned records');
      console.log('4. Re-run verification');
    }
    
    console.log('\n📄 Verification report saved to verification_report.json');
    
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Handle script execution
if (require.main === module) {
  verifyMigration();
}

module.exports = { verifyMigration };
