'use client'

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider, http } from 'wagmi'
import { sepolia } from 'wagmi/chains' // 👈 修改 1: 引入 sepolia
import { 
  RainbowKitProvider, 
  getDefaultConfig, 
  darkTheme 
} from '@rainbow-me/rainbowkit'
import '@rainbow-me/rainbowkit/styles.css'

// 创建查询客户端
const queryClient = new QueryClient()

// 创建 Wagmi 配置
// 注意：RainbowKit 的 getDefaultConfig 已经返回了完整的 Config，不需要再包一层 createConfig
const config = getDefaultConfig({
  appName: 'Prometheus Trap',
  // 👈 修改 2: 优先读取环境变量，读不到再用占位符
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'YOUR_PROJECT_ID', 
  chains: [sepolia], // 👈 修改 3: 目标链改为 sepolia
  transports: {
    [sepolia.id]: http(), // 👈 修改 4: 传输层改为 sepolia
  },
  ssr: true,
})

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          modalSize="compact"
          // 👈 修改 5: 使用 darkTheme 并定制为黑客终端风格 (黑底绿字)
          theme={darkTheme({
            accentColor: '#00ff00', // 按钮变绿
            accentColorForeground: 'black', // 按钮文字变黑
            borderRadius: 'small',
            overlayBlur: 'small',
          })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}