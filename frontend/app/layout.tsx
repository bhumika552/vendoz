import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vendoz - Digital Product Marketplace',
  description: 'Buy and sell digital products like courses, templates, designs, and ebooks',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  )
}
