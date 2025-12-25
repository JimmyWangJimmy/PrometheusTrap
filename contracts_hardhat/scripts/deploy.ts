import { ethers } from "hardhat";
import hre from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("🚀 开始部署 PrometheusVault 合约...");

  // 1. 获取部署者账户
  const [deployer] = await ethers.getSigners();
  console.log(`📝 部署者地址: ${deployer.address}`);
  console.log(`💰 账户余额: ${(await deployer.provider.getBalance(deployer.address)).toString()}`);

  // 2. 获取 AI 代理钱包地址
  // 优先读取 .env，如果没有则默认使用部署者 (方便测试)
  const agentWallet = process.env.AGENT_ADDRESS || process.env.AGENT_WALLET_ADDRESS || deployer.address;
  console.log(`🤖 AI代理钱包: ${agentWallet}`);

  // 3. 部署合约
  // ⚠️ 修正点：你的合约需要 2 个参数 (Owner, Agent)
  const PrometheusVault = await ethers.getContractFactory("PrometheusVault");
  const prometheusVault = await PrometheusVault.deploy(deployer.address, agentWallet);

  console.log("⏳ 等待合约上链确认...");
  await prometheusVault.waitForDeployment();

  const contractAddress = await prometheusVault.getAddress();

  console.log("----------------------------------------------------");
  console.log(`✅ PrometheusVault 部署成功!`);
  console.log(`📍 合约地址: ${contractAddress}`);
  console.log(`👤 所有者 (Owner): ${deployer.address}`);
  console.log(`🤖 AI代理 (Agent): ${agentWallet}`);
  console.log("----------------------------------------------------");
  console.log("👉 请将上面的【合约地址】复制到 backend/.env 文件中！");

  // 4. 验证合约 (如果有 API Key)
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("⏳ 等待 6 个区块确认以便验证...");
    try {
      await prometheusVault.deploymentTransaction()?.wait(6);
      
      console.log("正在验证合约...");
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [deployer.address, agentWallet], // 验证参数也必须是2个
      });
      console.log("✅ 合约验证成功!");
    } catch (error) {
      console.log("⚠️ 合约验证跳过或失败 (不影响使用):", error);
    }
  }
}

main().catch((error) => {
  console.error("❌ 部署失败:", error);
  process.exitCode = 1;
});