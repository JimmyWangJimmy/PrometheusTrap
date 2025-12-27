import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from '@/components/Providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Prometheus Trap - Adversarial AI Vault Game',
  description: 'A reverse Turing test game where you hack an AI to win the vault prize',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-black text-terminal-green`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}