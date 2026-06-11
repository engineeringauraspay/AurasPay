use anchor_lang::prelude::*;

pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

// Glob re-exports bring the #[derive(Accounts)] generated types to crate root
// so the #[program] macro can resolve them.
#[allow(ambiguous_glob_reexports)]
pub use instructions::split_payment::*;
#[allow(ambiguous_glob_reexports)]
pub use instructions::split_token_payment::*;

declare_id!("2c2Qv6eTQ43tWHEnwmMwByjWUJoneAoUh2yY9zPghyx7");

#[program]
pub mod contract {
    use super::*;

    /// Split a SOL payment: 99% to merchant, 1% to platform fee wallet.
    pub fn split_payment(ctx: Context<SplitPayment>, amount: u64) -> Result<()> {
        instructions::split_payment::handler(ctx, amount)
    }

    /// Split an SPL token payment (USDC/USDT): 99% to merchant, 1% to platform.
    pub fn split_token_payment(ctx: Context<SplitTokenPayment>, amount: u64) -> Result<()> {
        instructions::split_token_payment::handler(ctx, amount)
    }
}
