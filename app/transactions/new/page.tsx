"use client"

import { useEffect, useState } from "react"
import { Category } from "@/types"
import { getCategories } from "@/lib/storage"
import TransactionForm from "@/components/transactions/TransactionForm"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"

export default function NewTransactionPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setCategories(getCategories())
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">収支登録</h1>
      <Card>
        <CardContent>
          <TransactionForm categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}
