"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Category } from "@/types"
import { addCategory, updateCategory } from "@/lib/storage"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Button } from "@/components/ui/Button"

const PRESET_COLORS = [
  "#FF6B6B", "#FF8E53", "#FFC300", "#C70039",
  "#4E89AE", "#6C5CE7", "#00B894", "#E17055",
  "#A29BFE", "#00CEC9", "#FDCB6E", "#636E72",
  "#10B981", "#3B82F6", "#8B5CF6", "#F59E0B",
]

const schema = z.object({
  name: z.string().min(1, "カテゴリ名を入力してください"),
  type: z.enum(["income", "expense"]),
  color: z.string().min(1, "色を選択してください"),
})

type FormValues = z.infer<typeof schema>

interface CategoryFormProps {
  initialData?: Category
  defaultType?: "income" | "expense"
  onSave: () => void
  onCancel: () => void
}

export default function CategoryForm({ initialData, defaultType = "expense", onSave, onCancel }: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? "",
      type: initialData?.type ?? defaultType,
      color: initialData?.color ?? PRESET_COLORS[0],
    },
  })

  const selectedColor = watch("color")

  function onSubmit(data: FormValues) {
    if (initialData) {
      updateCategory(initialData.id, data)
    } else {
      addCategory(data)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="カテゴリ名"
        placeholder="カテゴリ名"
        error={errors.name?.message}
        {...register("name")}
      />
      <Select
        label="種別"
        error={errors.type?.message}
        {...register("type")}
      >
        <option value="expense">支出</option>
        <option value="income">収入</option>
      </Select>
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">カラー</p>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setValue("color", color)}
              className={`w-8 h-8 rounded-full border-2 transition-transform ${
                selectedColor === color
                  ? "border-gray-800 scale-110"
                  : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <input type="hidden" {...register("color")} />
        {errors.color && <p className="text-xs text-red-500 mt-1">{errors.color.message}</p>}
      </div>
      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>
          キャンセル
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {initialData ? "更新" : "追加"}
        </Button>
      </div>
    </form>
  )
}
