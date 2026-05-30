"use client"

import { useEffect, useState } from "react"
import { useParams, notFound } from "next/navigation"
import { Transaction, Category } from "@/types"
import { getCategories, getTransactions } from "@/lib/storage"
import TransactionForm from "@/components/transactions/TransactionForm"
import { Card, CardContent } from "@/components/ui/Card"

export default function EditTransactionPage() {
  const params = useParams()
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [mounted, setMounted] = useState(false)
  const [notFoundState, setNotFoundState] = useState(false)

  useEffect(() => {
    const cats = getCategories()
    const txs = getTransactions()
    const tx = txs.find((t) => t.id === params.id)
    if (!tx) {
      setNotFoundState(true)
    } else {
      setTransaction(tx)
    }
    setCategories(cats)
    setMounted(true)
  }, [params.id])

  if (!mounted) return null
  if (notFoundState) return <div className="text-center py-16 text-gray-400">取引が見つかりません</div>

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">取引を編集</h1>
      <Card>
        <CardContent>
          {transaction && <TransactionForm categories={categories} initialData={transaction} />}
        </CardContent>
      </Card>
    </div>
  )
}
