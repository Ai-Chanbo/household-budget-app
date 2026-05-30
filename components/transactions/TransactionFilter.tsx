"use client"

import { Category } from "@/types"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"

interface FilterState {
  month: string
  type: string
  categoryId: string
  keyword: string
}

interface TransactionFilterProps {
  filter: FilterState
  categories: Category[]
  onChange: (filter: FilterState) => void
}

export default function TransactionFilter({ filter, categories, onChange }: TransactionFilterProps) {
  function update(key: keyof FilterState, value: string) {
    onChange({ ...filter, [key]: value })
  }

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    return { value: m, label: `${d.getFullYear()}年${d.getMonth() + 1}月` }
  })

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Select
        label="月"
        value={filter.month}
        onChange={(e) => update("month", e.target.value)}
      >
        <option value="">すべての月</option>
        {months.map((m) => (
          <option key={m.value} value={m.value}>{m.label}</option>
        ))}
      </Select>

      <Select
        label="種別"
        value={filter.type}
        onChange={(e) => update("type", e.target.value)}
      >
        <option value="">すべて</option>
        <option value="income">収入</option>
        <option value="expense">支出</option>
      </Select>

      <Select
        label="カテゴリ"
        value={filter.categoryId}
        onChange={(e) => update("categoryId", e.target.value)}
      >
        <option value="">すべてのカテゴリ</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </Select>

      <Input
        label="キーワード"
        placeholder="メモを検索..."
        value={filter.keyword}
        onChange={(e) => update("keyword", e.target.value)}
      />
    </div>
  )
}
