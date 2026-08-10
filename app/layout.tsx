import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR, Geist_Mono } from 'next/font/google'
import './globals.css'

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-noto-sans-kr',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'ARIX — 디지털·AI 전환 수준 진단',
  description:
    'ARIX(AI Readiness Index): 기업의 AI 준비 정도를 진단하고, 현업 Pain Point에 맞는 솔루션과 투자 우선순위를 제시합니다.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#2f4739',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${geistMono.variable} bg-background`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
