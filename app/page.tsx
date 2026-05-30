"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Transaction, Category, FixedCost } from "@/types"
import {
  getTransactions,
  getCategories,
  getFixedCosts,
  getTransactionsByMonth,
} from "@/lib/storage"
import {
  calcSummary,
  getCurrentYear,
  getCurrentMonthNumber,
  groupByCategory,
  groupByDay,
  getMonthLabel,
  getCurrentMonth,
} from "@/lib/utils"
import SummaryCards from "@/components/dashboard/SummaryCards"
import ExpensePieChart from "@/components/dashboard/ExpensePieChart"
import DailyChart from "@/components/dashboard/DailyChart"
import RecentTransactions from "@/components/dashboard/RecentTransactions"
import { Button } from "@/components/ui/Button"

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [fixedCosts, setFixedCosts] = useState<FixedCost[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const cats = getCategories()
    const fcs = getFixedCosts()
    const txs = getTransactionsByMonth(getCurrentYear(), getCurrentMonthNumber())
    const all = getTransactions()
    setCategories(cats)
    setFixedCosts(fcs)
    setTransactions(txs)
    setAllTransactions(all)
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="flex items-center justify-center min-h-64 text-gray-400">読み込み中...</div>
  }

  const { income, expense, balance } = calcSummary(transactions)
  const fixedCostTotal = fixedCosts.reduce((sum, f) => sum + f.amount, 0)
  const categoryData = groupByCategory(transactions, categories)
  const dailyData = groupByDay(transactions)
  const monthLabel = getMonthLabel(getCurrentMonth())

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
          <p className="text-sm text-gray-500 mt-0.5">{monthLabel}の家計状況</p>
        </div>
        <Link href="/transactions/new">
          <Button size="md">+ 収支登録</Button>
        </Link>
      </div>

      <SummaryCards
        income={income}
        expense={expense}
        balance={balance}
        fixedCostTotal={fixedCostTotal}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExpensePieChart data={categoryData} />
        <DailyChart data={dailyData} />
      </div>

      <RecentTransactions transactions={allTransactions} categories={categories} />
    </div>
  )
}
