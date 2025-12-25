import { config } from 'dotenv';
import { execSync } from 'child_process';

// 加载环境变量
config();

console.log('🚀 开始部署Prometheus Trap后端服务...');

// 检查必要环境变量
const requiredEnvVars = [
  'DEEPSEEK_API_KEY',
  'AGENT_PRIVATE_KEY',
  'RPC_URL',
  'VAULT_CONTRACT_ADDRESS'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ 缺少必要环境变量:');
  missingVars.forEach(varName => console.error(`   - ${varName}`));
  console.log('\n请参考 .env.example 文件配置环境变量');
  process.exit(1);
}

console.log('✅ 环境变量检查通过');

// 构建项目
console.log('📦 构建TypeScript项目...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ 项目构建成功');
} catch (error) {
  console.error('❌ 项目构建失败:', error);
  process.exit(1);
}

console.log('\n🎉 部署准备完成！');
console.log('运行以下命令启动服务:');
console.log('   npm start');
console.log('\n或者使用开发模式:');
console.log('   npm run dev');