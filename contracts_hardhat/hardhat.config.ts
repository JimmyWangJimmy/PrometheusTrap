import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import { config as dotenvConfig } from "dotenv";

// 加载环境变量
dotenvConfig();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // 本地开发网络
    hardhat: {},
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    
    // ✅ 新增：Sepolia 测试网 (Layer 1)
    sepolia: {
      // 优先读取环境变量，如果没有就用公共节点
      url: process.env.BASE_SEPOLIA_RPC || "https://rpc.sepolia.org", 
      chainId: 11155111,
      // 使用你的私钥
      accounts: process.env.AGENT_PRIVATE_KEY ? [process.env.AGENT_PRIVATE_KEY] : [],
    },

    // (暂时注释掉 Base，防止混淆)
    // baseSepolia: { ... }
  },
  
  // Etherscan 验证配置 (Sepolia 是标准链，不需要 customChains)
  etherscan: {
    apiKey: {
      sepolia: process.env.ETHERSCAN_API_KEY || "",
    },
  },

  // ✅ 关键修改：改为 ethers-v6 以匹配 deploy.ts 脚本
  typechain: {
    outDir: "typechain-types",
    target: "ethers-v6", 
  },
};

export default config;