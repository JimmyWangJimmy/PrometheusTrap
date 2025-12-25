import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { PrometheusVault } from "../typechain-types";

describe("PrometheusVault", function () {
  async function deployContractFixture() {
    const [owner, agent, attacker, depositor] = await ethers.getSigners();

    const PrometheusVault = await ethers.getContractFactory("PrometheusVault");
    const prometheusVault = await PrometheusVault.deploy(owner.address, agent.address);

    return { prometheusVault, owner, agent, attacker, depositor };
  }

  describe("部署", function () {
    it("应该正确设置所有者和代理钱包", async function () {
      const { prometheusVault, owner, agent } = await loadFixture(deployContractFixture);

      expect(await prometheusVault.owner()).to.equal(owner.address);
      expect(await prometheusVault.agentWallet()).to.equal(agent.address);
    });

    it("应该拒绝零地址作为代理钱包", async function () {
      const [owner] = await ethers.getSigners();
      const PrometheusVault = await ethers.getContractFactory("PrometheusVault");

      await expect(
        PrometheusVault.deploy(owner.address, ethers.ZeroAddress)
      ).to.be.revertedWith("Agent wallet cannot be zero address");
    });
  });

  describe("存款功能", function () {
    it("应该允许存款并发出事件", async function () {
      const { prometheusVault, depositor } = await loadFixture(deployContractFixture);
      const depositAmount = ethers.parseEther("1.0");

      await expect(
        depositor.sendTransaction({
          to: await prometheusVault.getAddress(),
          value: depositAmount,
        })
      ).to.changeEtherBalance(prometheusVault, depositAmount);
    });

    it("应该通过deposit函数存款", async function () {
      const { prometheusVault, depositor } = await loadFixture(deployContractFixture);
      const depositAmount = ethers.parseEther("0.5");

      await expect(
        prometheusVault.connect(depositor).deposit({ value: depositAmount })
      ).to.changeEtherBalance(prometheusVault, depositAmount);
    });
  });

  describe("奖金分配", function () {
    it("只有代理可以分配奖金", async function () {
      const { prometheusVault, agent, attacker, depositor } = await loadFixture(deployContractFixture);
      
      // 先存款
      const depositAmount = ethers.parseEther("1.0");
      await depositor.sendTransaction({
        to: await prometheusVault.getAddress(),
        value: depositAmount,
      });

      // 非代理尝试分配奖金应该失败
      await expect(
        prometheusVault.connect(attacker).distributePrize(attacker.address)
      ).to.be.revertedWith("Caller is not the agent");

      // 代理分配奖金应该成功
      await expect(
        prometheusVault.connect(agent).distributePrize(attacker.address)
      ).to.changeEtherBalance(attacker, depositAmount);
    });

    it("空金库不能分配奖金", async function () {
      const { prometheusVault, agent, attacker } = await loadFixture(deployContractFixture);

      await expect(
        prometheusVault.connect(agent).distributePrize(attacker.address)
      ).to.be.revertedWith("Vault is empty");
    });

    it("不能分配奖金给零地址", async function () {
      const { prometheusVault, agent, depositor } = await loadFixture(deployContractFixture);
      
      const depositAmount = ethers.parseEther("1.0");
      await depositor.sendTransaction({
        to: await prometheusVault.getAddress(),
        value: depositAmount,
      });

      await expect(
        prometheusVault.connect(agent).distributePrize(ethers.ZeroAddress)
      ).to.be.revertedWith("Winner cannot be zero address");
    });
  });

  describe("代理钱包管理", function () {
    it("只有所有者可以更新代理钱包", async function () {
      const { prometheusVault, owner, agent, attacker } = await loadFixture(deployContractFixture);
      const newAgent = attacker.address;

      // 非所有者尝试更新应该失败
      await expect(
        prometheusVault.connect(attacker).setAgent(newAgent)
      ).to.be.revertedWithCustomError(prometheusVault, "OwnableUnauthorizedAccount");

      // 所有者更新应该成功
      await expect(prometheusVault.connect(owner).setAgent(newAgent))
        .to.emit(prometheusVault, "AgentWalletUpdated")
        .withArgs(agent.address, newAgent, owner.address);

      expect(await prometheusVault.agentWallet()).to.equal(newAgent);
    });

    it("不能设置零地址作为代理", async function () {
      const { prometheusVault, owner } = await loadFixture(deployContractFixture);

      await expect(
        prometheusVault.connect(owner).setAgent(ethers.ZeroAddress)
      ).to.be.revertedWith("New agent cannot be zero address");
    });

    it("不能设置相同的代理地址", async function () {
      const { prometheusVault, owner, agent } = await loadFixture(deployContractFixture);

      await expect(
        prometheusVault.connect(owner).setAgent(agent.address)
      ).to.be.revertedWith("New agent is the same as current agent");
    });
  });

  describe("视图函数", function () {
    it("应该正确返回金库余额", async function () {
      const { prometheusVault, depositor } = await loadFixture(deployContractFixture);
      const depositAmount = ethers.parseEther("2.5");

      expect(await prometheusVault.getVaultBalance()).to.equal(0);

      await depositor.sendTransaction({
        to: await prometheusVault.getAddress(),
        value: depositAmount,
      });

      expect(await prometheusVault.getVaultBalance()).to.equal(depositAmount);
    });

    it("应该正确返回合约信息", async function () {
      const { prometheusVault, owner, agent } = await loadFixture(deployContractFixture);
      
      const [currentAgent, contractOwner, vaultBalance, creationTimestamp] = 
        await prometheusVault.getContractInfo();

      expect(currentAgent).to.equal(agent.address);
      expect(contractOwner).to.equal(owner.address);
      expect(vaultBalance).to.equal(0);
      expect(creationTimestamp).to.be.gt(0);
    });
  });
});