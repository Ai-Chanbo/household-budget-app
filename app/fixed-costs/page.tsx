"use client"

import { useEffect, useState, useCallback } from "react"
import { FixedCost, Category } from "@/types"
import { getFixedCosts, getCategories, deleteFixedCost } from "@/lib/storage"
import { formatCurrency } from "@/lib/utils"
import FixedCostForm from "@/components/fixed-costs/FixedCostForm"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"

export default function FixedCostsPage() {
  const [fixedCosts, setFixedCosts] = useState<FixedCost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<FixedCost | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const load = useCallback(() => {
    setFixedCosts(getFixedCosts())
    setCategories(getCategories())
  }, [])

  useEffect(() => {
    load()
    setMounted(true)
  }, [load])

  if (!mounted) return null

  const total = fixedCosts.reduce((sum, f) => sum + f.amount, 0)

  function handleEdit(fc: FixedCost) {
    setEditTarget(fc)
    setShowForm(true)
  }

  function handleDelete(id: string) {
    deleteFixedCost(id)
    setConfirmId(null)
    load()
  }

  function handleSave() {
    setShowForm(false)
    setEditTarget(null)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">固定費管理</h1>
          <p className="text-sm text-gray-500 mt-0.5">月間固定費合計：<span className="font-semibold text-orange-500">{formatCurrency(total)}</span></p>
        </div>
        <Button onClick={() => { setEditTarget(null); setShowForm(true) }}>+ 追加</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editTarget ? "固定費を編集" : "固定費を登録"}</CardTitle>
          </CardHeader>
          <CardContent>
            <FixedCostForm
              categories={categories}
              initialData={editTarget ?? undefined}
              onSave={handleSave}
              onCancel={() => { setShowForm(false); setEditTarget(null) }}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {fixedCosts.length === 0 ? (
            <div className="px-5 py-12 text-center text-gray-400 text-sm">
              固定費が登録されていません
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {fixedCosts.map((fc) => {
                const cat = categories.find((c) => c.id === fc.categoryId)
                return (
                  <li key={fc.id} className="flex items-center justify-between px-5 py-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cat?.color ?? "#ccc" }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800">{fc.name}</p>
                        <p className="text-xs text-gray-400">
                          {cat?.name ?? "不明"} · 毎月{fc.paymentDay}日
                          {fc.memo && ` · ${fc.memo}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                      <span className="text-sm font-bold text-gray-800">{formatCurrency(fc.amount)}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(fc)}>編集</Button>
                        {confirmId === fc.id ? (
                          <div className="flex gap-1">
                            <Button variant="danger" size="sm" onClick={() => handleDelete(fc.id)}>削除</Button>
                            <Button variant="secondary" size="sm" onClick={() => setConfirmId(null)}>戻る</Button>
                          </div>
                        ) : (
                          <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setConfirmId(fc.id)}>削除</Button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
