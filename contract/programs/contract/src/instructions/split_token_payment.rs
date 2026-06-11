use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::constants::{BPS_DENOMINATOR, FEE_BPS, PLATFORM_FEE_WALLET};
use crate::error::ErrorCode;

/// Splits an SPL token payment (USDC / USDT):
///   - (amount * 9900 / 10000) → merchant ATA  (99%)
///   - (amount - merchant_amount)  → platform ATA (1%)
///
/// Both ATAs must already exist. The platform ATA is pre-created at server startup.
pub fn handler(ctx: Context<SplitTokenPayment>, amount: u64) -> Result<()> {
    require!(amount > 0, ErrorCode::ZeroAmount);
    require!(amount >= 100, ErrorCode::AmountTooSmall);

    let merchant_bps = BPS_DENOMINATOR
        .checked_sub(FEE_BPS)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    let merchant_amount = amount
        .checked_mul(merchant_bps)
        .ok_or(ErrorCode::ArithmeticOverflow)?
        .checked_div(BPS_DENOMINATOR)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    let platform_amount = amount
        .checked_sub(merchant_amount)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    // Transfer 99% to merchant ATA
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.key(),
            Transfer {
                from: ctx.accounts.payer_ata.to_account_info(),
                to: ctx.accounts.merchant_ata.to_account_info(),
                authority: ctx.accounts.payer.to_account_info(),
            },
        ),
        merchant_amount,
    )?;

    // Transfer 1% to platform ATA
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.key(),
            Transfer {
                from: ctx.accounts.payer_ata.to_account_info(),
                to: ctx.accounts.platform_ata.to_account_info(),
                authority: ctx.accounts.payer.to_account_info(),
            },
        ),
        platform_amount,
    )?;

    emit!(TokenPaymentSplitEvent {
        payer: ctx.accounts.payer.key(),
        merchant: ctx.accounts.merchant_ata.owner,
        platform: ctx.accounts.platform_ata.owner,
        mint: ctx.accounts.payer_ata.mint,
        total_amount: amount,
        merchant_amount,
        platform_amount,
    });

    msg!(
        "Token payment split: {} units → {} merchant, {} platform",
        amount,
        merchant_amount,
        platform_amount
    );

    Ok(())
}

#[derive(Accounts)]
pub struct SplitTokenPayment<'info> {
    /// The customer paying — must sign
    #[account(mut)]
    pub payer: Signer<'info>,

    /// Payer's token account (source of funds)
    #[account(
        mut,
        constraint = payer_ata.owner == payer.key() @ ErrorCode::InvalidPlatformWallet
    )]
    pub payer_ata: Account<'info, TokenAccount>,

    /// Merchant's token account (receives 99%)
    #[account(mut)]
    pub merchant_ata: Account<'info, TokenAccount>,

    /// Platform fee token account (receives 1%)
    /// CHECK: owner must be PLATFORM_FEE_WALLET
    #[account(
        mut,
        constraint = platform_ata.owner.to_string() == PLATFORM_FEE_WALLET
            @ ErrorCode::InvalidPlatformWallet
    )]
    pub platform_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[event]
pub struct TokenPaymentSplitEvent {
    pub payer: Pubkey,
    pub merchant: Pubkey,
    pub platform: Pubkey,
    pub mint: Pubkey,
    pub total_amount: u64,
    pub merchant_amount: u64,
    pub platform_amount: u64,
}
