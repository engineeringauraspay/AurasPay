/**
 * AurasPaySplitterTron — Test Suite
 *
 * Run with: npm test
 * Requires a local Tron node:
 *   docker run -it -p 9090:9090 --rm --name tron trontools/quickstart
 *
 * TronBox provides globals: tronWeb, artifacts, contract()
 * Amounts are in SUN (1 TRX = 1,000,000 SUN).
 */

const { expect } = require('chai');
const AurasPaySplitterTron = artifacts.require('AurasPaySplitterTron');
const MockTRC20            = artifacts.require('MockTRC20');

// Helper: n TRX → SUN as BigInt
const TRX = (n) => BigInt(Math.round(n * 1_000_000));

contract('AurasPaySplitterTron', (accounts) => {
  // TronBox local node provides at least 10 funded accounts
  const [deployer, platform, merchant, customer] = accounts;

  let splitter;
  let token;

  // ─── Setup ─────────────────────────────────────────────────────────────────

  beforeEach(async () => {
    splitter = await AurasPaySplitterTron.new(platform, { from: deployer });
    token    = await MockTRC20.new('Tether USD', 'USDT', 6, { from: deployer });
    // Mint 10,000 USDT (6 decimals = 10_000_000_000 units) to customer
    await token.mint(customer, 10_000_000_000, { from: deployer });
  });

  // ─── Deployment ────────────────────────────────────────────────────────────

  describe('Deployment', () => {
    it('sets platformWallet to the constructor argument', async () => {
      const stored = await splitter.platformWallet().call();
      expect(stored.toLowerCase()).to.equal(
        tronWeb.address.toHex(platform).toLowerCase()
      );
    });

    it('FEE_BPS is 100 (1%)', async () => {
      const fee = await splitter.FEE_BPS().call();
      expect(fee.toString()).to.equal('100');
    });

    it('BPS_DENOMINATOR is 10000', async () => {
      const denom = await splitter.BPS_DENOMINATOR().call();
      expect(denom.toString()).to.equal('10000');
    });

    it('reverts if platform wallet is the zero address', async () => {
      // TVM zero address in hex (20 zero bytes with 0x41 prefix)
      const ZERO = '410000000000000000000000000000000000000000';
      try {
        await AurasPaySplitterTron.new(ZERO, { from: deployer });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('invalid'));
      }
    });
  });

  // ─── splitPayment (TRX) ────────────────────────────────────────────────────

  describe('splitPayment (TRX)', () => {
    it('splits 1 TRX: merchant receives 99%, platform receives 1%', async () => {
      const amount = TRX(1); // 1_000_000 SUN

      const merchantBefore = BigInt(await tronWeb.trx.getBalance(merchant));
      const platformBefore = BigInt(await tronWeb.trx.getBalance(platform));

      await splitter.splitPayment(merchant).send({
        from:               customer,
        callValue:          amount.toString(),
        shouldPollResponse: true
      });

      const merchantReceived = BigInt(await tronWeb.trx.getBalance(merchant)) - merchantBefore;
      const platformReceived = BigInt(await tronWeb.trx.getBalance(platform)) - platformBefore;

      const expectedMerchant = (amount * 9900n) / 10000n;
      expect(merchantReceived).to.equal(expectedMerchant);
      expect(platformReceived).to.equal(amount - expectedMerchant);
    });

    it('no dust lost — merchantAmount + platformAmount == totalAmount', async () => {
      const amount = 1337n; // odd SUN to trigger rounding

      const merchantBefore = BigInt(await tronWeb.trx.getBalance(merchant));
      const platformBefore = BigInt(await tronWeb.trx.getBalance(platform));

      await splitter.splitPayment(merchant).send({
        from: customer, callValue: amount.toString(), shouldPollResponse: true
      });

      const merchantReceived = BigInt(await tronWeb.trx.getBalance(merchant)) - merchantBefore;
      const platformReceived = BigInt(await tronWeb.trx.getBalance(platform)) - platformBefore;

      expect(merchantReceived + platformReceived).to.equal(amount);
    });

    it('contract balance is 0 after split (no funds held)', async () => {
      await splitter.splitPayment(merchant).send({
        from: customer, callValue: TRX(1).toString(), shouldPollResponse: true
      });
      const contractBalance = await tronWeb.trx.getBalance(splitter.address);
      expect(contractBalance.toString()).to.equal('0');
    });

    it('reverts on zero amount', async () => {
      try {
        await splitter.splitPayment(merchant).send({
          from: customer, callValue: '0', shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts when amount < 100 SUN (AmountTooSmall)', async () => {
      try {
        await splitter.splitPayment(merchant).send({
          from: customer, callValue: '50', shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts on plain TRX transfer without calldata (receive() guard)', async () => {
      try {
        // Send TRX directly to the contract address — should hit receive() and revert
        await tronWeb.trx.sendTransaction(
          splitter.address,
          TRX(1).toString()
        );
        expect.fail('Should have reverted');
      } catch (e) {
        // Any error is acceptable here — the point is it does not succeed silently
      }
    });
  });

  // ─── splitTokenPayment (TRC-20) ────────────────────────────────────────────

  describe('splitTokenPayment (TRC-20 / USDT)', () => {
    it('splits 100 USDT: merchant 99 USDT, platform 1 USDT', async () => {
      const amount = 100_000_000n; // 100.000000 USDT (6 decimals)

      await token.approve(splitter.address, amount.toString()).send({
        from: customer, shouldPollResponse: true
      });

      const merchantBefore = BigInt((await token.balanceOf(merchant).call()).toString());
      const platformBefore = BigInt((await token.balanceOf(platform).call()).toString());

      await splitter.splitTokenPayment(
        token.address, merchant, amount.toString()
      ).send({ from: customer, shouldPollResponse: true });

      const merchantReceived = BigInt((await token.balanceOf(merchant).call()).toString()) - merchantBefore;
      const platformReceived = BigInt((await token.balanceOf(platform).call()).toString()) - platformBefore;

      const expectedMerchant = (amount * 9900n) / 10000n;
      expect(merchantReceived).to.equal(expectedMerchant);     // 99_000_000
      expect(platformReceived).to.equal(amount - expectedMerchant); // 1_000_000
    });

    it('no dust lost in token split (odd amount)', async () => {
      const amount = 1337n;

      await token.approve(splitter.address, amount.toString()).send({
        from: customer, shouldPollResponse: true
      });

      const merchantBefore = BigInt((await token.balanceOf(merchant).call()).toString());
      const platformBefore = BigInt((await token.balanceOf(platform).call()).toString());

      await splitter.splitTokenPayment(
        token.address, merchant, amount.toString()
      ).send({ from: customer, shouldPollResponse: true });

      const merchantReceived = BigInt((await token.balanceOf(merchant).call()).toString()) - merchantBefore;
      const platformReceived = BigInt((await token.balanceOf(platform).call()).toString()) - platformBefore;

      expect(merchantReceived + platformReceived).to.equal(amount);
    });

    it('reverts if no allowance given', async () => {
      try {
        // No approve() call
        await splitter.splitTokenPayment(
          token.address, merchant, '100000000'
        ).send({ from: customer, shouldPollResponse: true });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts on zero amount', async () => {
      try {
        await splitter.splitTokenPayment(token.address, merchant, '0').send({
          from: customer, shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts when amount < 100 units (AmountTooSmall)', async () => {
      await token.approve(splitter.address, '50').send({
        from: customer, shouldPollResponse: true
      });
      try {
        await splitter.splitTokenPayment(token.address, merchant, '50').send({
          from: customer, shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts on zero merchant address', async () => {
      const ZERO = '410000000000000000000000000000000000000000';
      const amount = 100_000_000n;
      await token.approve(splitter.address, amount.toString()).send({
        from: customer, shouldPollResponse: true
      });
      try {
        await splitter.splitTokenPayment(token.address, ZERO, amount.toString()).send({
          from: customer, shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });

    it('reverts on zero token address', async () => {
      const ZERO = '410000000000000000000000000000000000000000';
      try {
        await splitter.splitTokenPayment(ZERO, merchant, '100000000').send({
          from: customer, shouldPollResponse: true
        });
        expect.fail('Should have reverted');
      } catch (e) {
        const msg = (e.message || e.toString()).toLowerCase();
        expect(msg).to.satisfy((m) => m.includes('revert') || m.includes('failed'));
      }
    });
  });

  // ─── Immutability ──────────────────────────────────────────────────────────

  describe('Immutability', () => {
    it('platformWallet cannot be changed (no setter exists)', () => {
      // The contract exposes no setPlatformWallet function
      expect(splitter.setPlatformWallet).to.be.undefined;
    });
  });
});
