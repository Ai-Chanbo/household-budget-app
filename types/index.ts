export type TransactionType = "income" | "expense"

export type PaymentMethod =
  | "cash"
  | "credit_card"
  | "electronic_money"
  | "bank_transfer"
  | "other"

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "現金",
  credit_card: "クレジットカード",
  electronic_money: "電子マネー",
  bank_transfer: "銀行振込",
  other: "その他",
}

export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  paymentMethod: PaymentMethod
  date: string
  memo?: string
  createdAt: string
  updatedAt: string
}

export type Category = {
  id: string
  name: string
  type: TransactionType
  color: string
  createdAt: string
  updatedAt: string
}

export type FixedCost = {
  id: string
  name: string
  amount: number
  categoryId: string
  paymentDay: number
  memo?: string
  createdAt: string
  updatedAt: string
}

export type CategoryBudget = {
  categoryId: string
  amount: number
}

export type Budget = {
  id: string
  month: string
  totalBudget: number
  categoryBudgets: CategoryBudget[]
  createdAt: string
  updatedAt: string
}

export const DEFAULT_EXPENSE_CATEGORIES: Omit<Category, "id" | "createdAt" | "updatedAt">[] = [
  { name: "食費", type: "expense", color: "#FF6B6B" },
  { name: "外食", type: "expense", color: "#FF8E53" },
  { name: "交通費", type: "expense", color: "#FFC300" },
  { name: "家賃", type: "expense", color: "#C70039" },
  { name: "水道光熱費", type: "expense", color: "#4E89AE" },
  { name: "通信費", type: "expense", color: "#6C5CE7" },
  { name: "日用品", type: "expense", color: "#00B894" },
  { name: "医療費", type: "expense", color: "#E17055" },
  { name: "娯楽", type: "expense", color: "#A29BFE" },
  { name: "学習", type: "expense", color: "#00CEC9" },
  { name: "交際費", type: "expense", color: "#FDCB6E" },
  { name: "サブスク", type: "expense", color: "#636E72" },
  { name: "その他", type: "expense", color: "#B2BEC3" },
]

export const DEFAULT_INCOME_CATEGORIES: Omit<Category, "id" | "createdAt" | "updatedAt">[] = [
  { name: "給与", type: "income", color: "#00B894" },
  { name: "副業", type: "income", color: "#55EFC4" },
  { name: "事業収入", type: "income", color: "#00CEC9" },
  { name: "臨時収入", type: "income", color: "#6C5CE7" },
  { name: "その他", type: "income", color: "#B2BEC3" },
]
