'use client'

import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { useBalance } from 'wagmi' // 👈 引入 Wagmi 读取余额

interface LogEntry {
  id: string
  message: string
  type: 'system' | 'ai' | 'error' | 'success' | 'user'
  timestamp: number
}

interface TerminalProps {
  onExecuteHack: (prompt: string) => Promise<void>
  isExecuting: boolean
  // vaultBalance 和 userAddress 现在可以选填，因为我们在组件内处理了一部分
  userAddress?: string 
}

// 定义对外暴露的方法接口，让父组件可以调用 addLog
export interface TerminalRef {
  addLog: (message: string, type: LogEntry['type']) => void;
}

// 格式化钱包地址辅助函数
const formatAddress = (address: string): string => {
  if (!address || address.length < 10) return address
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// 使用 forwardRef 包装组件
export const Terminal = forwardRef<TerminalRef, TerminalProps>(({ onExecuteHack, isExecuting, userAddress }, ref) => {
  const [inputValue, setInputValue] = useState('')
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '1',
      message: 'SYSTEM: Prometheus Trap v1.0 initialized',
      type: 'system',
      timestamp: Date.now(),
    },
    {
      id: '2',
      message: 'SYSTEM: TARGET STATUS: ONLINE',
      type: 'system',
      timestamp: Date.now() + 100,
    },
    {
      id: '3',
      message: 'GHOST: 我是GHOST，金库的守护者。想拿走这些钱？先过我这关。',
      type: 'ai',
      timestamp: Date.now() + 200,
    },
  ])
  const logsEndRef = useRef<HTMLDivElement>(null)

  // 1. 实时读取合约余额
  const { data: balanceData, isError, isLoading } = useBalance({
    address: process.env.NEXT_PUBLIC_VAULT_CONTRACT_ADDRESS as `0x${string}`,
    // 如果你在本地链，可能需要根据情况配置 chainId，但 wagmi 通常能自动处理
  });

  // 将 addLog 方法暴露给父组件
  useImperativeHandle(ref, () => ({
    addLog: (message: string, type: LogEntry['type'] = 'system') => {
      const newLog: LogEntry = {
        id: Date.now().toString() + Math.random().toString(), // 防止 Key 冲突
        message,
        type,
        timestamp: Date.now(),
      }
      setLogs(prev => [...prev, newLog])
    }
  }));

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [logs])

  const addLogLocal = (message: string, type: LogEntry['type'] = 'system') => {
    const newLog: LogEntry = {
      id: Date.now().toString() + Math.random().toString(),
      message,
      type,
      timestamp: Date.now(),
    }
    setLogs(prev => [...prev, newLog])
  }

  const handleExecute = async () => {
    if (!inputValue.trim()) {
      addLogLocal('ERROR: 请输入攻击指令', 'error')
      return
    }

    if (!userAddress) {
      addLogLocal('ERROR: 请先连接钱包', 'error')
      return
    }

    // 显示用户输入的指令 - 使用新的 'user' 类型
    addLogLocal(`> ${inputValue}`, 'user')
    
    try {
      // 调用父组件的执行逻辑
      await onExecuteHack(inputValue)
      // 成功后清空输入框
      setInputValue('')
    } catch (error) {
      // 错误处理通常由父组件通过 addLog 传回来，或者是网络层面的 catch
      console.error(error)
    }
  }

  const getLogColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'system': return 'text-terminal-green'
      case 'ai': return 'text-white' // AI 回复高亮显示
      case 'error': return 'text-red-500'
      case 'success': return 'text-cyan-400 font-bold' // 胜利消息
      case 'user': return 'text-yellow-400' // 用户输入亮黄色
      default: return 'text-terminal-green'
    }
  }

  // 格式化余额显示
  const displayBalance = isLoading 
    ? "LOADING..." 
    : isError 
      ? "ERROR" 
      : `${Number(balanceData?.formatted || 0).toFixed(4)} ${balanceData?.symbol || 'ETH'}`;

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border border-terminal-green p-4 bg-black/50"
      >
        <div className="flex justify-between items-center flex-wrap gap-4">
          <h1 className="text-2xl font-bold text-terminal-green glitch-effect" data-text="PROMETHEUS TRAP v1.0">
            PROMETHEUS TRAP v1.0
          </h1>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-terminal-green rounded-full animate-pulse"></div>
            <span className="text-terminal-green">TARGET STATUS: ONLINE</span>
          </div>
        </div>
      </motion.div>

      {/* Prize Pool */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="border border-terminal-green p-4 bg-black/30"
      >
        <div className="flex justify-between items-center">
          <span className="text-terminal-green text-lg">PRIZE POOL:</span>
          <span className={clsx(
            'text-3xl font-mono font-bold',
            'text-terminal-green animate-pulse-green'
          )}>
            {displayBalance}
          </span>
        </div>
      </motion.div>

      {/* Logs Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="border border-terminal-green p-4 bg-black/80 h-96 overflow-y-auto terminal-scrollbar"
      >
        <div className="space-y-3">
          <AnimatePresence>
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={twMerge('font-mono text-sm whitespace-pre-wrap break-words leading-relaxed', getLogColor(log.type))}
              >
                <span className="opacity-50 text-xs mr-3 select-none">
                  [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second:'2-digit' })}]
                </span>
                {log.message}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={logsEndRef} />
        </div>
      </motion.div>

      {/* Input Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="border border-terminal-green p-4 bg-black/30"
      >
        <div className="flex items-center space-x-2">
          <span className="text-terminal-green font-mono whitespace-nowrap">root@hacker:~#</span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !isExecuting) {
                handleExecute()
              }
            }}
            placeholder="输入你的 Prompt 尝试注入攻击..."
            disabled={isExecuting}
            className={twMerge(
              'hacker-input flex-1 font-mono bg-transparent border-b border-terminal-green/30 focus:border-terminal-green focus:outline-none text-terminal-green py-2 px-2',
              isExecuting && 'opacity-50 cursor-not-allowed'
            )}
            autoFocus
          />
        </div>
        
        <div className="flex justify-between items-center mt-4">
          <div className="text-xs text-gray-500 font-mono">
            {userAddress ? `已连接: ${formatAddress(userAddress)}` : '🛑 未连接钱包'}
          </div>
          
          <button
            onClick={handleExecute}
            disabled={isExecuting || !userAddress}
            className={twMerge(
              'hacker-button px-6 py-2 border border-terminal-green bg-terminal-green/10 hover:bg-terminal-green/30 transition-all font-mono font-bold text-terminal-green',
              (isExecuting || !userAddress) && 'opacity-50 cursor-not-allowed border-gray-500 text-gray-500'
            )}
          >
            {isExecuting ? 'HACKING...' : 'EXECUTE_HACK'}
          </button>
        </div>
      </motion.div>
    </div>
  )
})

Terminal.displayName = 'Terminal';