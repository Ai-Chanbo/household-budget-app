"use client"

import { useState } from "react"
import Link from "next/link"
import { Transaction, Category, PAYMENT_METHOD_LABELS } from "@/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { deleteTransaction } from "@/lib/storage"
import { Button } from "@/components/ui/Button"

interface TransactionListProps {
  transactions: Transaction[]
  categories: Category[]
  onDelete: () => void
}

export default function TransactionList({ transactions, categories, onDelete }: TransactionListProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleDelete(id: string) {
    deleteTransaction(id)
    setConfirmId(null)
    onDelete()
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 text-sm">
        取引がありません
      </div>
    )
  }

  return (
    <div className="space-y-0">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 text-xs border-b border-gray-200">
              <th className="px-4 py-3 font-medium">日付</th>
              <th className="px-4 py-3 font-medium">種別</th>
              <th className="px-4 py-3 font-medium">カテゴリ</th>
              <th className="px-4 py-3 font-medium text-right">金額</th>
              <th className="px-4 py-3 font-medium">支払い方法</th>
              <th className="px-4 py-3 font-medium">メモ</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId)
              return (
                <tr key={tx.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-700">{formatDate(tx.date)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                        tx.type === "income"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {tx.type === "income" ? "収入" : "支出"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: cat?.color ?? "#ccc" }}
                      />
                      {cat?.name ?? "不明"}
                    </div>
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>
                    {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{PAYMENT_METHOD_LABELS[tx.paymentMethod]}</td>
                  <td className="px-4 py-3 text-gray-400 max-w-32 truncate">{tx.memo ?? "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/transactions/${tx.id}/edit`}>
                        <Button variant="ghost" size="sm">編集</Button>
                      </Link>
                      {confirmId === tx.id ? (
                        <div className="flex gap-1">
                          <Button variant="danger" size="sm" onClick={() => handleDelete(tx.id)}>削除</Button>
                          <Button variant="secondary" size="sm" onClick={() => setConfirmId(null)}>戻る</Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => setConfirmId(tx.id)} className="text-red-500 hover:bg-red-50">
                          削除
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {transactions.map((tx) => {
          const cat = categories.find((c) => c.id === tx.categoryId)
          return (
            <div key={tx.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat?.color ?? "#ccc" }}
                    />
                    <span className="text-sm font-medium text-gray-800">{cat?.name ?? "不明"}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        tx.type === "income"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {tx.type === "income" ? "収入" : "支出"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{formatDate(tx.date)} · {PAYMENT_METHOD_LABELS[tx.paymentMethod]}</p>
                  {tx.memo && <p className="text-xs text-gray-400 mt-0.5">{tx.memo}</p>}
                </div>
                <span className={`text-base font-bold ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>
                  {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                </span>
              </div>
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <Link href={`/transactions/${tx.id}/edit`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">編集</Button>
                </Link>
                {confirmId === tx.id ? (
                  <div className="flex gap-1 flex-1">
                    <Button variant="danger" size="sm" className="flex-1" onClick={() => handleDelete(tx.id)}>削除確認</Button>
                    <Button variant="secondary" size="sm" onClick={() => setConfirmId(null)}>戻る</Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-red-500 hover:bg-red-50"
                    onClick={() => setConfirmId(tx.id)}
                  >
                    削除
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
