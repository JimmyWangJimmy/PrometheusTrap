import { buildModule } from "@nomicfoundation/hardhat-ignition-viem/modules";

const PrometheusVaultModule = buildModule("PrometheusVaultModule", (m) => {
  // 从环境变量获取代理钱包地址，如果没有则使用部署者地址
  const agentWallet = m.getParameter(
    "agentWallet", 
    process.env.AGENT_WALLET_ADDRESS || "0x0000000000000000000000000000000000000000"
  );
  
  // 部署合约
  const prometheusVault = m.contract("PrometheusVault", [
    m.getAccount(0), // 部署者作为初始所有者
    agentWallet
  ]);

  // 如果代理钱包是零地址，设置部署者为代理（用于测试）
  if (agentWallet === "0x0000000000000000000000000000000000000000") {
    m.call(prometheusVault, "setAgent", [m.getAccount(0)]);
  }

  return { prometheusVault };
});

export default PrometheusVaultModule;