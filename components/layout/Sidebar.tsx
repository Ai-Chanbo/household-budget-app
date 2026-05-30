"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "ダッシュボード", icon: "🏠" },
  { href: "/transactions/new", label: "収支登録", icon: "✏️" },
  { href: "/transactions", label: "取引一覧", icon: "📋" },
  { href: "/fixed-costs", label: "固定費", icon: "📌" },
  { href: "/categories", label: "カテゴリ", icon: "🏷️" },
  { href: "/reports", label: "レポート", icon: "📊" },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-5 border-b border-gray-200">
        <h1 className="text-xl font-bold text-blue-600">💰 家計簿</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
