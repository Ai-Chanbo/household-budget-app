"use client"

import { useEffect, useState, useCallback } from "react"
import { Category } from "@/types"
import { getCategories, deleteCategory } from "@/lib/storage"
import CategoryForm from "@/components/categories/CategoryForm"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const load = useCallback(() => {
    setCategories(getCategories())
  }, [])

  useEffect(() => {
    load()
    setMounted(true)
  }, [load])

  if (!mounted) return null

  const expenseCategories = categories.filter((c) => c.type === "expense")
  const incomeCategories = categories.filter((c) => c.type === "income")

  function handleEdit(cat: Category) {
    setEditTarget(cat)
    setShowForm(true)
  }

  function handleDelete(id: string) {
    deleteCategory(id)
    setConfirmId(null)
    load()
  }

  function handleSave() {
    setShowForm(false)
    setEditTarget(null)
    load()
  }

  function CategorySection({ title, cats }: { title: string; cats: Category[] }) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent className="p-0">
          {cats.length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">カテゴリがありません</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {cats.map((cat) => (
                <li key={cat.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border border-gray-100" style={{ backgroundColor: cat.color }} />
                    <span className="text-sm font-medium text-gray-800">{cat.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(cat)}>編集</Button>
                    {confirmId === cat.id ? (
                      <div className="flex gap-1">
                        <Button variant="danger" size="sm" onClick={() => handleDelete(cat.id)}>削除</Button>
                        <Button variant="secondary" size="sm" onClick={() => setConfirmId(null)}>戻る</Button>
                      </div>
                    ) : (
                      <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setConfirmId(cat.id)}>削除</Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">カテゴリ管理</h1>
        <Button onClick={() => { setEditTarget(null); setShowForm(true) }}>+ 追加</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editTarget ? "カテゴリを編集" : "カテゴリを追加"}</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryForm
              initialData={editTarget ?? undefined}
              onSave={handleSave}
              onCancel={() => { setShowForm(false); setEditTarget(null) }}
            />
          </CardContent>
        </Card>
      )}

      <CategorySection title="支出カテゴリ" cats={expenseCategories} />
      <CategorySection title="収入カテゴリ" cats={incomeCategories} />
    </div>
  )
}
