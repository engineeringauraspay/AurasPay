use {
    anchor_lang::{solana_program::instruction::Instruction, InstructionData, ToAccountMetas},
    litesvm::LiteSVM,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_transaction::versioned::VersionedTransaction,
};

/// Test that split_payment correctly routes 99% to merchant and 1% to platform.
#[test]
fn test_split_payment() {
    let program_id = contract::id();
    let payer = Keypair::new();
    let merchant = Keypair::new();

    // Use the hardcoded platform fee wallet from the contract constants
    let platform_pubkey: anchor_lang::solana_program::pubkey::Pubkey =
        contract::constants::PLATFORM_FEE_WALLET.parse().unwrap();

    let mut svm = LiteSVM::new();
    let bytes = include_bytes!("../../../target/deploy/contract.so");
    svm.add_program(program_id, bytes).unwrap();

    // Fund the payer with 1 SOL (1_000_000_000 lamports)
    svm.airdrop(&payer.pubkey(), 1_000_000_000).unwrap();

    let amount: u64 = 100_000_000; // 0.1 SOL

    let instruction = Instruction::new_with_bytes(
        program_id,
        &contract::instruction::SplitPayment { amount }.data(),
        contract::accounts::SplitPayment {
            payer: payer.pubkey(),
            merchant: merchant.pubkey(),
            platform: platform_pubkey,
            system_program: anchor_lang::solana_program::system_program::ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[instruction], Some(&payer.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[payer]).unwrap();

    let res = svm.send_transaction(tx);
    assert!(res.is_ok(), "split_payment failed: {:?}", res.err());

    // Verify balances
    let merchant_balance = svm.get_balance(&merchant.pubkey()).unwrap_or(0);
    let platform_balance = svm.get_balance(&platform_pubkey).unwrap_or(0);

    let expected_merchant = amount * 9900 / 10000; // 99_000_000
    let expected_platform = amount - expected_merchant; // 1_000_000

    assert_eq!(
        merchant_balance, expected_merchant,
        "Merchant should receive 99%: expected {}, got {}",
        expected_merchant, merchant_balance
    );
    assert_eq!(
        platform_balance, expected_platform,
        "Platform should receive 1%: expected {}, got {}",
        expected_platform, platform_balance
    );
}
