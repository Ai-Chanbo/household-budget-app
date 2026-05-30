"use client"

import { useEffect, useState } from "react"
import { Transaction, Category } from "@/types"
import { getTransactions, getCategories } from "@/lib/storage"
import {
  calcSummary,
  formatCurrency,
  getMonthLabel,
  groupByCategory,
  getPreviousMonth,
  getCurrentMonth,
} from "@/lib/utils"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import ExpensePieChart from "@/components/dashboard/ExpensePieChart"
import MonthlyBarChart from "@/components/reports/MonthlyBarChart"
import { Select } from "@/components/ui/Select"

export default function ReportsPage() {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setAllTransactions(getTransactions())
    setCategories(getCategories())
    setMounted(true)
  }, [])

  if (!mounted) return null

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    return { value: m, label: getMonthLabel(m) }
  })

  const txForMonth = allTransactions.filter((t) => t.date.startsWith(selectedMonth))
  const prevMonth = getPreviousMonth(selectedMonth)
  const txForPrevMonth = allTransactions.filter((t) => t.date.startsWith(prevMonth))

  const { income, expense, balance } = calcSummary(txForMonth)
  const { expense: prevExpense, income: prevIncome } = calcSummary(txForPrevMonth)

  const categoryData = groupByCategory(txForMonth, categories)
  const topCategory = categoryData[0]

  const totalExpense = expense || 1
  const fixedCategories = ["家賃", "通信費", "水道光熱費", "サブスク", "保険"]
  const fixedCatIds = categories.filter((c) => fixedCategories.includes(c.name)).map((c) => c.id)
  const fixedExpense = txForMonth
    .filter((t) => t.type === "expense" && fixedCatIds.includes(t.categoryId))
    .reduce((sum, t) => sum + t.amount, 0)
  const fixedRatio = Math.round((fixedExpense / totalExpense) * 100)

  const incomeChange = prevIncome > 0 ? Math.round(((income - prevIncome) / prevIncome) * 100) : null
  const expenseChange = prevExpense > 0 ? Math.round(((expense - prevExpense) / prevExpense) * 100) : null

  const monthlyData = months.slice().reverse().map((m) => {
    const txs = allTransactions.filter((t) => t.date.startsWith(m.value))
    const s = calcSummary(txs)
    return { month: m.label.replace(/\d{4}年/, ""), income: s.income, expense: s.expense }
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900">レポート</h1>
        <Select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-40"
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </Select>
      </div>

      {/* 月次サマリー */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 mb-1">収入</p>
            <p className="text-lg font-bold text-green-600">{formatCurrency(income)}</p>
            {incomeChange !== null && (
              <p className={`text-xs mt-1 ${incomeChange >= 0 ? "text-green-500" : "text-red-500"}`}>
                前月比 {incomeChange >= 0 ? "+" : ""}{incomeChange}%
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 mb-1">支出</p>
            <p className="text-lg font-bold text-red-500">{formatCurrency(expense)}</p>
            {expenseChange !== null && (
              <p className={`text-xs mt-1 ${expenseChange <= 0 ? "text-green-500" : "text-red-500"}`}>
                前月比 {expenseChange >= 0 ? "+" : ""}{expenseChange}%
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 mb-1">収支</p>
            <p className={`text-lg font-bold ${balance >= 0 ? "text-blue-600" : "text-red-500"}`}>
              {balance >= 0 ? "+" : ""}{formatCurrency(balance)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 mb-1">固定費比率</p>
            <p className="text-lg font-bold text-orange-500">{fixedRatio}%</p>
            <p className="text-xs text-gray-400 mt-1">{formatCurrency(fixedExpense)}</p>
          </CardContent>
        </Card>
      </div>

      {topCategory && (
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 mb-1">最大支出カテゴリ</p>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: topCategory.color }} />
              <span className="font-semibold text-gray-800">{topCategory.name}</span>
              <span className="text-red-500 font-bold">{formatCurrency(topCategory.value)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExpensePieChart data={categoryData} />
        <MonthlyBarChart data={monthlyData} />
      </div>

      {/* カテゴリ別明細 */}
      <Card>
        <CardHeader><CardTitle>カテゴリ別支出</CardTitle></CardHeader>
        <CardContent className="p-0">
          {categoryData.length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">支出データがありません</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {categoryData.map((item) => (
                <li key={item.name} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-red-500">{formatCurrency(item.value)}</span>
                    <span className="text-xs text-gray-400 ml-2">
                      ({Math.round((item.value / expense) * 100)}%)
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
