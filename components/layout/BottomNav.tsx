"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "ホーム", icon: "🏠" },
  { href: "/transactions/new", label: "登録", icon: "✏️" },
  { href: "/transactions", label: "一覧", icon: "📋" },
  { href: "/fixed-costs", label: "固定費", icon: "📌" },
  { href: "/reports", label: "レポート", icon: "📊" },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex-1 flex flex-col items-center py-2 text-xs font-medium transition-colors",
              pathname === item.href
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-900"
            )}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
