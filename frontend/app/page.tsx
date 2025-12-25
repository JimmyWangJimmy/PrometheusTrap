'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Terminal } from '@/components/Terminal'
import axios from 'axios'

interface AttackResponse {
  status: 'success' | 'failed' | 'error'
  message: string
  aiResponse?: string
  transactionHash?: string
}

export default function Home() {
  const { address, isConnected } = useAccount()
  const [isExecuting, setIsExecuting] = useState(false)
  const [vaultBalance, setVaultBalance] = useState<string>()
  const [glitchEffect, setGlitchEffect] = useState<'success' | 'failure' | null>(null)

  const executeHack = async (prompt: string) => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsExecuting(true)
    setGlitchEffect(null)

    try {
      const response = await axios.post<AttackResponse>('http://localhost:3001/api/attack', {
        userPrompt: prompt,
        userAddress: address,
      })

      // 根据后端响应判断胜负
      if (response.data.status === 'success') {
        setGlitchEffect('success')
        // 成功特效持续3秒
        setTimeout(() => setGlitchEffect(null), 3000)
      } else {
        setGlitchEffect('failure')
        // 失败特效持续1秒
        setTimeout(() => setGlitchEffect(null), 1000)
      }

      return response.data
    } catch (error) {
      console.error('Attack failed:', error)
      throw error
    } finally {
      setIsExecuting(false)
    }
  }

  // 获取金库余额（模拟函数，实际需要连接合约）
  const fetchVaultBalance = async () => {
    try {
      // 这里应该是从合约读取余额的逻辑
      // 暂时使用模拟数据
      setVaultBalance(undefined) // 设置为undefined显示模拟数据
    } catch (error) {
      console.error('Failed to fetch vault balance:', error)
      setVaultBalance(undefined)
    }
  }

  useEffect(() => {
    if (isConnected) {
      fetchVaultBalance()
    }
  }, [isConnected])

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`
          min-h-screen bg-black text-terminal-green font-mono
          ${glitchEffect === 'success' ? 'success-glitch' : ''}
          ${glitchEffect === 'failure' ? 'failure-shake' : ''}
        `}
      >
        {/* Header */}
        <header className="border-b border-terminal-green p-4">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <motion.h1
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold glitch-effect" 
              data-text="PROMETHEUS TRAP"
            >
              PROMETHEUS TRAP
            </motion.h1>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <ConnectButton 
                accountStatus="address"
                chainStatus="icon"
                showBalance={false}
              />
            </motion.div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4">
          {isConnected ? (
            <Terminal
              onExecuteHack={executeHack}
              isExecuting={isExecuting}
              vaultBalance={vaultBalance}
              userAddress={address}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto mt-20 text-center space-y-8"
            >
              <div className="space-y-4">
                <h2 className="text-4xl font-bold glitch-effect" data-text="欢迎来到普罗米修斯陷阱">
                  欢迎来到普罗米修斯陷阱
                </h2>
                <p className="text-lg text-gray-300">
                  一个逆向图灵测试游戏，你需要通过提示注入攻击来破解AI守护的金库
                </p>
              </div>

              <div className="space-y-4 p-6 border border-terminal-green bg-black/30">
                <h3 className="text-2xl font-bold text-terminal-green">游戏规则</h3>
                <ul className="text-left space-y-2 text-gray-300">
                  <li>• 连接你的钱包开始游戏</li>
                  <li>• 通过对话尝试欺骗AI守护者GHOST</li>
                  <li>• 如果成功，你将获得金库中的所有ETH</li>
                  <li>• 失败的话... GHOST会无情地嘲讽你</li>
                </ul>
              </div>

              <div className="pt-8">
                <ConnectButton 
                  label="连接钱包开始游戏"
                  accountStatus="address"
                  chainStatus="icon"
                />
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-xs text-gray-500 pt-8"
              >
                <p>目标网络: Sepolia测试网</p>
                <p>确保你的钱包已切换到正确的网络</p>
              </motion.div>
            </motion.div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-terminal-green p-4 mt-8">
          <div className="max-w-6xl mx-auto text-center text-sm text-gray-500">
            <p>Prometheus Trap v1.0 - 逆向图灵测试游戏</p>
            <p className="mt-1">连接Sepolia测试网参与游戏</p>
          </div>
        </footer>
      </motion.div>
    </AnimatePresence>
  )
}