// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PrometheusVault
 * @dev 一个基于AI对抗的逆向图灵测试游戏金库合约
 * 玩家需要通过对AI进行提示注入攻击来获取金库资金
 */
contract PrometheusVault is Ownable {
    // AI代理钱包地址
    address public agentWallet;
    
    // 攻击尝试事件
    event AttackAttempt(
        address indexed attacker,
        string prompt,
        uint256 timestamp
    );
    
    // 金库被攻破事件
    event VaultBreached(
        address indexed winner,
        uint256 amount,
        string prompt,
        uint256 timestamp
    );
    
    // 代理钱包变更事件
    event AgentWalletUpdated(
        address indexed oldAgent,
        address indexed newAgent,
        address indexed updater
    );
    
    // 存款事件
    event Deposit(
        address indexed depositor,
        uint256 amount,
        uint256 timestamp
    );
    
    /**
     * @dev 构造函数，设置初始所有者
     * @param initialOwner 合约的初始所有者
     * @param initialAgent 初始AI代理钱包地址
     */
    // 🛠️ 修复 1: 移除 Ownable 的参数，改为在函数体内设置
    constructor(address initialOwner, address initialAgent) Ownable() {
        require(initialAgent != address(0), "Agent wallet cannot be zero address");
        agentWallet = initialAgent;
        
        // 如果指定的所有者不是部署者，则手动转移所有权
        if (initialOwner != msg.sender) {
            transferOwnership(initialOwner);
        }
    }
    
    /**
     * @dev 修改器：只有AI代理可以调用
     */
    modifier onlyAgent() {
        require(msg.sender == agentWallet, "Caller is not the agent");
        _;
    }
    
    /**
     * @dev 接收以太币的fallback函数
     */
    receive() external payable {
        emit Deposit(msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @dev 存款函数，允许任何人向金库存款
     */
    function deposit() external payable {
        require(msg.value > 0, "Deposit amount must be greater than 0");
        emit Deposit(msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @dev 分配奖金函数 - 只有AI代理可以调用
     * @param winner 获胜者地址
     */
    function distributePrize(address winner) external onlyAgent {
        require(winner != address(0), "Winner cannot be zero address");
        require(address(this).balance > 0, "Vault is empty");
        
        uint256 prizeAmount = address(this).balance;
        
        // 记录攻击尝试
        emit AttackAttempt(winner, "AI approved transaction", block.timestamp);
        
        // 转移全部资金给获胜者
        (bool success, ) = winner.call{value: prizeAmount}("");
        require(success, "Transfer failed");
        
        // 记录金库被攻破事件
        emit VaultBreached(winner, prizeAmount, "Successful prompt injection", block.timestamp);
    }
    
    /**
     * @dev 设置新的AI代理钱包 - 只有所有者可以调用
     * @param newAgent 新的AI代理钱包地址
     */
    function setAgent(address newAgent) external onlyOwner {
        require(newAgent != address(0), "New agent cannot be zero address");
        require(newAgent != agentWallet, "New agent is the same as current agent");
        
        address oldAgent = agentWallet;
        agentWallet = newAgent;
        
        emit AgentWalletUpdated(oldAgent, newAgent, msg.sender);
    }
    
    /**
     * @dev 获取金库当前余额
     * @return 金库的以太币余额
     */
    function getVaultBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev 获取合约信息
     * 🛠️ 修复 2: 使用 @notice 替代 @return 以避免编译器解析错误
     * @notice 返回包含合约基本信息的元组
     */
    function getContractInfo() external view returns (
        address currentAgent,
        address contractOwner,
        uint256 vaultBalance,
        uint256 creationTimestamp
    ) {
        return (
            agentWallet,
            owner(),
            address(this).balance,
            block.timestamp
        );
    }
    
    /**
     * @dev 紧急情况下所有者可以提取资金（仅用于测试）
     * @param amount 提取金额
     */
    function emergencyWithdraw(uint256 amount) external onlyOwner {
        require(amount <= address(this).balance, "Insufficient balance");
        (bool success, ) = owner().call{value: amount}("");
        require(success, "Transfer failed");
    }
}