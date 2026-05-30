"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Transaction, Category, PaymentMethod, PAYMENT_METHOD_LABELS } from "@/types"
import { addTransaction, updateTransaction } from "@/lib/storage"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Textarea } from "@/components/ui/Textarea"
import { Button } from "@/components/ui/Button"

const schema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.string().min(1, "金額を入力してください").refine(
    (v) => !isNaN(Number(v)) && Number(v) >= 1,
    "1円以上の金額を入力してください"
  ),
  categoryId: z.string().min(1, "カテゴリを選択してください"),
  paymentMethod: z.enum(["cash", "credit_card", "electronic_money", "bank_transfer", "other"]),
  date: z.string().min(1, "日付を入力してください"),
  memo: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface TransactionFormProps {
  categories: Category[]
  initialData?: Transaction
}

export default function TransactionForm({ categories, initialData }: TransactionFormProps) {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<"income" | "expense">(
    initialData?.type ?? "expense"
  )

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: initialData?.type ?? "expense",
      amount: initialData?.amount?.toString() ?? "",
      categoryId: initialData?.categoryId ?? "",
      paymentMethod: (initialData?.paymentMethod as PaymentMethod) ?? "cash",
      date: initialData?.date ?? new Date().toISOString().slice(0, 10),
      memo: initialData?.memo ?? "",
    },
  })

  const currentType = watch("type")
  const filteredCategories = categories.filter((c) => c.type === currentType)

  function handleTypeChange(type: "income" | "expense") {
    setSelectedType(type)
    setValue("type", type)
    setValue("categoryId", "")
  }

  function onSubmit(data: FormValues) {
    const payload = {
      type: data.type,
      amount: Number(data.amount),
      categoryId: data.categoryId,
      paymentMethod: data.paymentMethod as PaymentMethod,
      date: data.date,
      memo: data.memo || undefined,
    }

    if (initialData) {
      updateTransaction(initialData.id, payload)
    } else {
      addTransaction(payload)
    }
    router.push("/transactions")
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* 種別選択 */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">種別</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleTypeChange("expense")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
              currentType === "expense"
                ? "bg-red-500 text-white border-red-500"
                : "bg-white text-gray-600 border-gray-300 hover:border-red-300"
            }`}
          >
            支出
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("income")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
              currentType === "income"
                ? "bg-green-500 text-white border-green-500"
                : "bg-white text-gray-600 border-gray-300 hover:border-green-300"
            }`}
          >
            収入
          </button>
        </div>
        <input type="hidden" {...register("type")} />
      </div>

      {/* 金額 */}
      <Input
        label="金額 (円)"
        type="number"
        inputMode="numeric"
        placeholder="0"
        error={errors.amount?.message}
        {...register("amount")}
      />

      {/* カテゴリ */}
      <Select
        label="カテゴリ"
        error={errors.categoryId?.message}
        {...register("categoryId")}
      >
        <option value="">カテゴリを選択</option>
        {filteredCategories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </Select>

      {/* 日付 */}
      <Input
        label="日付"
        type="date"
        error={errors.date?.message}
        {...register("date")}
      />

      {/* 支払い方法 */}
      <Select
        label="支払い方法"
        error={errors.paymentMethod?.message}
        {...register("paymentMethod")}
      >
        {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      {/* メモ */}
      <Textarea
        label="メモ (任意)"
        placeholder="メモを入力"
        {...register("memo")}
      />

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={() => router.back()}
        >
          キャンセル
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {initialData ? "更新" : "登録"}
        </Button>
      </div>
    </form>
  )
}
