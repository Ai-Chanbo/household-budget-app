"use client"

import { formatCurrency } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/Card"

interface SummaryCardsProps {
  income: number
  expense: number
  balance: number
  budget?: number
  fixedCostTotal: number
}

export default function SummaryCards({ income, expense, balance, budget, fixedCostTotal }: SummaryCardsProps) {
  const remaining = budget ? budget - expense : null

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <Card>
        <CardContent className="py-4">
          <p className="text-xs text-gray-500 mb-1">今月の収入</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(income)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-4">
          <p className="text-xs text-gray-500 mb-1">今月の支出</p>
          <p className="text-xl font-bold text-red-500">{formatCurrency(expense)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-4">
          <p className="text-xs text-gray-500 mb-1">今月の収支</p>
          <p className={`text-xl font-bold ${balance >= 0 ? "text-blue-600" : "text-red-500"}`}>
            {balance >= 0 ? "+" : ""}{formatCurrency(balance)}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-4">
          <p className="text-xs text-gray-500 mb-1">固定費合計</p>
          <p className="text-xl font-bold text-orange-500">{formatCurrency(fixedCostTotal)}</p>
          {remaining !== null && (
            <p className="text-xs text-gray-400 mt-1">予算残：{formatCurrency(remaining)}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
