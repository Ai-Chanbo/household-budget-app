"use client"

import Link from "next/link"
import { Transaction, Category, PAYMENT_METHOD_LABELS } from "@/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"

interface RecentTransactionsProps {
  transactions: Transaction[]
  categories: Category[]
}

export default function RecentTransactions({ transactions, categories }: RecentTransactionsProps) {
  const recent = transactions.slice(0, 7)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>最近の取引</CardTitle>
        <Link href="/transactions" className="text-xs text-blue-600 hover:underline">
          すべて見る
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {recent.length === 0 ? (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">取引がありません</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recent.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId)
              return (
                <li key={tx.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: cat?.color ?? "#ccc" }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {cat?.name ?? "不明"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDate(tx.date)} · {PAYMENT_METHOD_LABELS[tx.paymentMethod]}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold flex-shrink-0 ml-3 ${
                      tx.type === "income" ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
