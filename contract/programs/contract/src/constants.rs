/// Platform fee wallet — receives 1% of every payment.
/// Hardcoded at compile time; cannot be changed without redeploying the contract.
pub const PLATFORM_FEE_WALLET: &str = "HmKAcbKZMuZgsDwdZDGYHKNxiRJ9aCMbzydTEmyZqMtB";

/// Fee basis points: 100 = 1%
pub const FEE_BPS: u64 = 100;

/// Basis points denominator
pub const BPS_DENOMINATOR: u64 = 10_000;
