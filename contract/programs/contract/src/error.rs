use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid platform fee wallet address")]
    InvalidPlatformWallet,

    #[msg("Payment amount must be greater than zero")]
    ZeroAmount,

    #[msg("Amount too small to split (minimum 100 lamports / token units)")]
    AmountTooSmall,

    #[msg("Arithmetic overflow in fee calculation")]
    ArithmeticOverflow,
}
