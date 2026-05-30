"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { FixedCost, Category } from "@/types"
import { addFixedCost, updateFixedCost } from "@/lib/storage"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Textarea } from "@/components/ui/Textarea"
import { Button } from "@/components/ui/Button"

const schema = z.object({
  name: z.string().min(1, "名称を入力してください"),
  amount: z.string().min(1, "金額を入力してください").refine(
    (v) => !isNaN(Number(v)) && Number(v) >= 1,
    "1円以上の金額を入力してください"
  ),
  categoryId: z.string().min(1, "カテゴリを選択してください"),
  paymentDay: z.string().refine(
    (v) => Number(v) >= 1 && Number(v) <= 31,
    "1〜31の日付を入力してください"
  ),
  memo: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface FixedCostFormProps {
  categories: Category[]
  initialData?: FixedCost
  onSave: () => void
  onCancel: () => void
}

export default function FixedCostForm({ categories, initialData, onSave, onCancel }: FixedCostFormProps) {
  const expenseCategories = categories.filter((c) => c.type === "expense")

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? "",
      amount: initialData?.amount?.toString() ?? "",
      categoryId: initialData?.categoryId ?? "",
      paymentDay: initialData?.paymentDay?.toString() ?? "1",
      memo: initialData?.memo ?? "",
    },
  })

  function onSubmit(data: FormValues) {
    const payload = {
      name: data.name,
      amount: Number(data.amount),
      categoryId: data.categoryId,
      paymentDay: Number(data.paymentDay),
      memo: data.memo || undefined,
    }
    if (initialData) {
      updateFixedCost(initialData.id, payload)
    } else {
      addFixedCost(payload)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="固定費名"
        placeholder="例：家賃、通信費"
        error={errors.name?.message}
        {...register("name")}
      />
      <Input
        label="金額 (円)"
        type="number"
        inputMode="numeric"
        placeholder="0"
        error={errors.amount?.message}
        {...register("amount")}
      />
      <Select
        label="カテゴリ"
        error={errors.categoryId?.message}
        {...register("categoryId")}
      >
        <option value="">カテゴリを選択</option>
        {expenseCategories.map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </Select>
      <Input
        label="支払日"
        type="number"
        min={1}
        max={31}
        placeholder="1〜31"
        error={errors.paymentDay?.message}
        {...register("paymentDay")}
      />
      <Textarea
        label="メモ (任意)"
        placeholder="メモを入力"
        {...register("memo")}
      />
      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>
          キャンセル
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {initialData ? "更新" : "登録"}
        </Button>
      </div>
    </form>
  )
}
