"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Transaction, Category } from "@/types"
import { getTransactions, getCategories } from "@/lib/storage"
import { formatCurrency, calcSummary } from "@/lib/utils"
import TransactionList from "@/components/transactions/TransactionList"
import TransactionFilter from "@/components/transactions/TransactionFilter"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"

interface FilterState {
  month: string
  type: string
  categoryId: string
  keyword: string
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filter, setFilter] = useState<FilterState>({
    month: "",
    type: "",
    categoryId: "",
    keyword: "",
  })
  const [mounted, setMounted] = useState(false)

  const load = useCallback(() => {
    setTransactions(getTransactions())
    setCategories(getCategories())
  }, [])

  useEffect(() => {
    load()
    setMounted(true)
  }, [load])

  if (!mounted) return null

  const filtered = transactions.filter((tx) => {
    if (filter.month && !tx.date.startsWith(filter.month)) return false
    if (filter.type && tx.type !== filter.type) return false
    if (filter.categoryId && tx.categoryId !== filter.categoryId) return false
    if (filter.keyword && !(tx.memo ?? "").includes(filter.keyword)) return false
    return true
  })

  const { income, expense, balance } = calcSummary(filtered)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">取引一覧</h1>
        <Link href="/transactions/new">
          <Button>+ 登録</Button>
        </Link>
      </div>

      <Card>
        <CardContent>
          <TransactionFilter filter={filter} categories={categories} onChange={setFilter} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-gray-500">収入</p>
          <p className="font-bold text-green-600">{formatCurrency(income)}</p>
        </div>
        <div className="bg-red-50 rounded-xl p-3">
          <p className="text-xs text-gray-500">支出</p>
          <p className="font-bold text-red-500">{formatCurrency(expense)}</p>
        </div>
        <div className={`rounded-xl p-3 ${balance >= 0 ? "bg-blue-50" : "bg-orange-50"}`}>
          <p className="text-xs text-gray-500">収支</p>
          <p className={`font-bold ${balance >= 0 ? "text-blue-600" : "text-red-500"}`}>
            {balance >= 0 ? "+" : ""}{formatCurrency(balance)}
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <TransactionList
            transactions={filtered}
            categories={categories}
            onDelete={load}
          />
        </CardContent>
      </Card>
    </div>
  )
}
