const { ethers } = require('hardhat');
const { expect } = require('chai');
const { loadFixture } = require('@nomicfoundation/hardhat-toolbox/network-helpers');

/**
 * AurasPaySplitter — Test Suite
 *
 * Run with: npm test
 * (Uses Hardhat's in-process EVM — no RPC or real ETH needed)
 */

describe('AurasPaySplitter', function () {

  // ─── Fixture ────────────────────────────────────────────────────────────────

  async function deployFixture() {
    const [deployer, platform, merchant, customer, other] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory('AurasPaySplitter');
    const splitter = await Factory.deploy(platform.address);
    await splitter.waitForDeployment();

    // Deploy a minimal ERC-20 mock (OpenZeppelin ERC20 presets work in Hardhat)
    const MockERC20 = await ethers.getContractFactory('MockERC20');
    const usdc = await MockERC20.deploy('USD Coin', 'USDC', 6);
    await usdc.waitForDeployment();

    // Mint 10,000 USDC (6 decimals) to customer
    const mintAmount = ethers.parseUnits('10000', 6);
    await usdc.mint(customer.address, mintAmount);

    return { splitter, usdc, deployer, platform, merchant, customer, other };
  }

  // ─── Deployment ─────────────────────────────────────────────────────────────

  describe('Deployment', function () {
    it('sets platformWallet correctly', async function () {
      const { splitter, platform } = await loadFixture(deployFixture);
      expect(await splitter.platformWallet()).to.equal(platform.address);
    });

    it('FEE_BPS is 100 (1%)', async function () {
      const { splitter } = await loadFixture(deployFixture);
      expect(await splitter.FEE_BPS()).to.equal(100n);
    });

    it('BPS_DENOMINATOR is 10000', async function () {
      const { splitter } = await loadFixture(deployFixture);
      expect(await splitter.BPS_DENOMINATOR()).to.equal(10_000n);
    });

    it('reverts if platform wallet is zero address', async function () {
      const Factory = await ethers.getContractFactory('AurasPaySplitter');
      await expect(Factory.deploy(ethers.ZeroAddress))
        .to.be.revertedWith('AurasPaySplitter: zero platform wallet');
    });
  });

  // ─── splitPayment (ETH) ─────────────────────────────────────────────────────

  describe('splitPayment (ETH)', function () {
    it('splits 1 ETH: merchant 99%, platform 1%', async function () {
      const { splitter, merchant, platform, customer } = await loadFixture(deployFixture);

      const amount = ethers.parseEther('1'); // 1 ETH = 1e18 wei

      const merchantBefore = await ethers.provider.getBalance(merchant.address);
      const platformBefore = await ethers.provider.getBalance(platform.address);

      await splitter.connect(customer).splitPayment(merchant.address, { value: amount });

      const merchantAfter = await ethers.provider.getBalance(merchant.address);
      const platformAfter = await ethers.provider.getBalance(platform.address);

      const merchantReceived = merchantAfter - merchantBefore;
      const platformReceived = platformAfter - platformBefore;

      // Merchant gets 99% = 9900 / 10000
      expect(merchantReceived).to.equal((amount * 9900n) / 10000n);
      // Platform gets remainder (= 1% for round numbers)
      expect(platformReceived).to.equal(amount - merchantReceived);
    });

    it('emits PaymentSplit event with correct values', async function () {
      const { splitter, merchant, platform, customer } = await loadFixture(deployFixture);
      const amount = ethers.parseEther('0.5');

      await expect(
        splitter.connect(customer).splitPayment(merchant.address, { value: amount })
      ).to.emit(splitter, 'PaymentSplit').withArgs(
        customer.address,
        merchant.address,
        platform.address,
        amount,
        (amount * 9900n) / 10000n,
        amount - (amount * 9900n) / 10000n
      );
    });

    it('no dust lost — merchantAmount + platformAmount == totalAmount', async function () {
      const { splitter, merchant, customer } = await loadFixture(deployFixture);

      // Use an odd amount that produces rounding
      const amount = 1337n; // wei

      const tx = await splitter.connect(customer).splitPayment(merchant.address, { value: amount });
      const receipt = await tx.wait();

      const event = receipt.logs
        .map(log => { try { return splitter.interface.parseLog(log); } catch { return null; } })
        .find(e => e && e.name === 'PaymentSplit');

      expect(event.args.merchantAmount + event.args.platformAmount).to.equal(amount);
    });

    it('reverts on zero amount', async function () {
      const { splitter, merchant, customer } = await loadFixture(deployFixture);
      await expect(
        splitter.connect(customer).splitPayment(merchant.address, { value: 0 })
      ).to.be.revertedWithCustomError(splitter, 'ZeroAmount');
    });

    it('reverts when amount < 100 wei', async function () {
      const { splitter, merchant, customer } = await loadFixture(deployFixture);
      await expect(
        splitter.connect(customer).splitPayment(merchant.address, { value: 50 })
      ).to.be.revertedWithCustomError(splitter, 'AmountTooSmall');
    });

    it('reverts on zero merchant address', async function () {
      const { splitter, customer } = await loadFixture(deployFixture);
      await expect(
        splitter.connect(customer).splitPayment(ethers.ZeroAddress, { value: ethers.parseEther('1') })
      ).to.be.revertedWithCustomError(splitter, 'InvalidMerchant');
    });

    it('contract balance is 0 after split (no funds held)', async function () {
      const { splitter, merchant, customer } = await loadFixture(deployFixture);
      await splitter.connect(customer).splitPayment(merchant.address, { value: ethers.parseEther('1') });
      expect(await ethers.provider.getBalance(await splitter.getAddress())).to.equal(0n);
    });

    it('rejects plain ETH transfers via receive()', async function () {
      const { splitter, customer } = await loadFixture(deployFixture);
      await expect(
        customer.sendTransaction({ to: await splitter.getAddress(), value: ethers.parseEther('1') })
      ).to.be.reverted;
    });
  });

  // ─── splitTokenPayment (ERC-20) ─────────────────────────────────────────────

  describe('splitTokenPayment (ERC-20 / USDC)', function () {
    it('splits 100 USDC: merchant 99 USDC, platform 1 USDC', async function () {
      const { splitter, usdc, merchant, platform, customer } = await loadFixture(deployFixture);

      const amount = ethers.parseUnits('100', 6); // 100 USDC
      const splitterAddr = await splitter.getAddress();

      // Customer approves the splitter contract
      await usdc.connect(customer).approve(splitterAddr, amount);

      const merchantBefore = await usdc.balanceOf(merchant.address);
      const platformBefore = await usdc.balanceOf(platform.address);

      await splitter.connect(customer).splitTokenPayment(
        await usdc.getAddress(),
        merchant.address,
        amount
      );

      const merchantReceived = (await usdc.balanceOf(merchant.address)) - merchantBefore;
      const platformReceived = (await usdc.balanceOf(platform.address)) - platformBefore;

      expect(merchantReceived).to.equal((amount * 9900n) / 10000n);
      expect(platformReceived).to.equal(amount - merchantReceived);
    });

    it('emits TokenPaymentSplit event', async function () {
      const { splitter, usdc, merchant, platform, customer } = await loadFixture(deployFixture);

      const amount = ethers.parseUnits('50', 6);
      const splitterAddr = await splitter.getAddress();
      const usdcAddr     = await usdc.getAddress();

      await usdc.connect(customer).approve(splitterAddr, amount);

      await expect(
        splitter.connect(customer).splitTokenPayment(usdcAddr, merchant.address, amount)
      ).to.emit(splitter, 'TokenPaymentSplit').withArgs(
        customer.address,
        usdcAddr,
        merchant.address,
        platform.address,
        amount,
        (amount * 9900n) / 10000n,
        amount - (amount * 9900n) / 10000n
      );
    });

    it('reverts if no allowance given', async function () {
      const { splitter, usdc, merchant, customer } = await loadFixture(deployFixture);
      const amount = ethers.parseUnits('100', 6);

      // No approve() call
      await expect(
        splitter.connect(customer).splitTokenPayment(
          await usdc.getAddress(), merchant.address, amount
        )
      ).to.be.reverted;
    });

    it('reverts on zero amount', async function () {
      const { splitter, usdc, merchant, customer } = await loadFixture(deployFixture);
      await expect(
        splitter.connect(customer).splitTokenPayment(await usdc.getAddress(), merchant.address, 0)
      ).to.be.revertedWithCustomError(splitter, 'ZeroAmount');
    });

    it('reverts when amount < 100 units', async function () {
      const { splitter, usdc, merchant, customer } = await loadFixture(deployFixture);
      const amount = 50n;
      const splitterAddr = await splitter.getAddress();
      await usdc.connect(customer).approve(splitterAddr, amount);
      await expect(
        splitter.connect(customer).splitTokenPayment(await usdc.getAddress(), merchant.address, amount)
      ).to.be.revertedWithCustomError(splitter, 'AmountTooSmall');
    });

    it('reverts on zero merchant address', async function () {
      const { splitter, usdc, customer } = await loadFixture(deployFixture);
      const amount = ethers.parseUnits('100', 6);
      await usdc.connect(customer).approve(await splitter.getAddress(), amount);
      await expect(
        splitter.connect(customer).splitTokenPayment(await usdc.getAddress(), ethers.ZeroAddress, amount)
      ).to.be.revertedWithCustomError(splitter, 'InvalidMerchant');
    });

    it('reverts on zero token address', async function () {
      const { splitter, merchant, customer } = await loadFixture(deployFixture);
      const amount = ethers.parseUnits('100', 6);
      await expect(
        splitter.connect(customer).splitTokenPayment(ethers.ZeroAddress, merchant.address, amount)
      ).to.be.revertedWithCustomError(splitter, 'InvalidToken');
    });

    it('no dust lost in token split', async function () {
      const { splitter, usdc, merchant, platform, customer } = await loadFixture(deployFixture);

      const amount = 1337n; // odd number to test rounding
      const splitterAddr = await splitter.getAddress();
      await usdc.connect(customer).approve(splitterAddr, amount);

      const merchantBefore = await usdc.balanceOf(merchant.address);
      const platformBefore = await usdc.balanceOf(platform.address);

      await splitter.connect(customer).splitTokenPayment(await usdc.getAddress(), merchant.address, amount);

      const merchantReceived = (await usdc.balanceOf(merchant.address)) - merchantBefore;
      const platformReceived = (await usdc.balanceOf(platform.address)) - platformBefore;

      expect(merchantReceived + platformReceived).to.equal(amount);
    });
  });

  // ─── Immutability ────────────────────────────────────────────────────────────

  describe('Immutability', function () {
    it('platformWallet cannot be changed (no setter exists)', async function () {
      const { splitter } = await loadFixture(deployFixture);
      // The contract has no setPlatformWallet function — calling it should fail
      expect(splitter.setPlatformWallet).to.be.undefined;
    });
  });
});
