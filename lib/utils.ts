import { Transaction, Category } from "@/types"

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

export function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

export function getCurrentYear(): number {
  return new Date().getFullYear()
}

export function getCurrentMonthNumber(): number {
  return new Date().getMonth() + 1
}

export function getMonthLabel(month: string): string {
  const [year, m] = month.split("-")
  return `${year}年${parseInt(m)}月`
}

export function calcSummary(transactions: Transaction[]) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)
  return { income, expense, balance: income - expense }
}

export function groupByCategory(
  transactions: Transaction[],
  categories: Category[]
): { name: string; value: number; color: string }[] {
  const map: Record<string, number> = {}
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      map[t.categoryId] = (map[t.categoryId] ?? 0) + t.amount
    })

  return Object.entries(map)
    .map(([categoryId, value]) => {
      const cat = categories.find((c) => c.id === categoryId)
      return {
        name: cat?.name ?? "不明",
        value,
        color: cat?.color ?? "#B2BEC3",
      }
    })
    .sort((a, b) => b.value - a.value)
}

export function groupByDay(
  transactions: Transaction[]
): { date: string; expense: number; income: number }[] {
  const map: Record<string, { expense: number; income: number }> = {}
  transactions.forEach((t) => {
    const day = t.date.slice(0, 10)
    if (!map[day]) map[day] = { expense: 0, income: 0 }
    if (t.type === "expense") map[day].expense += t.amount
    else map[day].income += t.amount
  })
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({ date, ...vals }))
}

export function getPreviousMonth(month: string): string {
  const [year, m] = month.split("-").map(Number)
  const prev = new Date(year, m - 2, 1)
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ")
}
