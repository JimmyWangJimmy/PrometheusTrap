# Prometheus Trap 后端部署指南

## 环境要求

- Node.js 18+
- npm 或 yarn
- DeepSeek API密钥
- Base Sepolia测试网ETH

## 部署步骤

### 1. 安装依赖
```bash
cd backend
npm install
```

### 2. 配置环境变量
复制 `.env.example` 为 `.env` 并填写实际值：
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```env
# DeepSeek API配置
DEEPSEEK_API_KEY=你的DeepSeek API密钥
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat

# 区块链配置
AGENT_PRIVATE_KEY=你的代理私钥（0x开头）
RPC_URL=https://sepolia.base.org
VAULT_CONTRACT_ADDRESS=部署后的金库合约地址

# 服务器配置
PORT=3001
NODE_ENV=development
```

### 3. 获取DeepSeek API密钥
1. 访问 [DeepSeek官网](https://www.deepseek.com/)
2. 注册账号并获取API密钥
3. 将API密钥填入 `.env` 文件

### 4. 配置区块链环境
1. 获取Base Sepolia测试网ETH
2. 创建新的以太坊钱包用于AI代理
3. 将私钥填入 `AGENT_PRIVATE_KEY`
4. 部署智能合约后更新 `VAULT_CONTRACT_ADDRESS`

### 5. 启动服务
开发模式：
```bash
npm run dev
```

生产模式：
```bash
npm run build
npm start
```

## API端点

- `POST /api/attack` - 提交攻击尝试
- `GET /api/vault-status` - 查询金库状态
- `GET /health` - 健康检查

## 测试
运行测试套件：
```bash
npm test
```

## 部署到Phala Network
此代码设计为可在Phala Network的TEE环境中运行。部署到Phala需要：
1. 将代码打包为Docker镜像
2. 通过Phala Network的部署流程
3. 配置TEE特定的环境变量