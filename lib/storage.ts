import { v4 as uuidv4 } from "uuid"
import {
  Transaction,
  Category,
  FixedCost,
  Budget,
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "@/types"

const KEYS = {
  TRANSACTIONS: "kakeibo_transactions",
  CATEGORIES: "kakeibo_categories",
  FIXED_COSTS: "kakeibo_fixed_costs",
  BUDGETS: "kakeibo_budgets",
}

function now() {
  return new Date().toISOString()
}

function getItem<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function setItem<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

// Categories
export function getCategories(): Category[] {
  const stored = getItem<Category>(KEYS.CATEGORIES)
  if (stored.length === 0) {
    const defaults = initDefaultCategories()
    return defaults
  }
  return stored
}

function initDefaultCategories(): Category[] {
  const all = [
    ...DEFAULT_EXPENSE_CATEGORIES,
    ...DEFAULT_INCOME_CATEGORIES,
  ].map((c) => ({
    ...c,
    id: uuidv4(),
    createdAt: now(),
    updatedAt: now(),
  }))
  setItem(KEYS.CATEGORIES, all)
  return all
}

export function addCategory(data: Omit<Category, "id" | "createdAt" | "updatedAt">): Category {
  const categories = getCategories()
  const newCat: Category = { ...data, id: uuidv4(), createdAt: now(), updatedAt: now() }
  setItem(KEYS.CATEGORIES, [...categories, newCat])
  return newCat
}

export function updateCategory(id: string, data: Partial<Omit<Category, "id" | "createdAt">>): Category | null {
  const categories = getCategories()
  const idx = categories.findIndex((c) => c.id === id)
  if (idx === -1) return null
  const updated = { ...categories[idx], ...data, updatedAt: now() }
  categories[idx] = updated
  setItem(KEYS.CATEGORIES, categories)
  return updated
}

export function deleteCategory(id: string): void {
  const categories = getCategories().filter((c) => c.id !== id)
  setItem(KEYS.CATEGORIES, categories)
}

// Transactions
export function getTransactions(): Transaction[] {
  return getItem<Transaction>(KEYS.TRANSACTIONS).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}

export function addTransaction(data: Omit<Transaction, "id" | "createdAt" | "updatedAt">): Transaction {
  const transactions = getItem<Transaction>(KEYS.TRANSACTIONS)
  const newTx: Transaction = { ...data, id: uuidv4(), createdAt: now(), updatedAt: now() }
  setItem(KEYS.TRANSACTIONS, [...transactions, newTx])
  return newTx
}

export function updateTransaction(id: string, data: Partial<Omit<Transaction, "id" | "createdAt">>): Transaction | null {
  const transactions = getItem<Transaction>(KEYS.TRANSACTIONS)
  const idx = transactions.findIndex((t) => t.id === id)
  if (idx === -1) return null
  const updated = { ...transactions[idx], ...data, updatedAt: now() }
  transactions[idx] = updated
  setItem(KEYS.TRANSACTIONS, transactions)
  return updated
}

export function deleteTransaction(id: string): void {
  const transactions = getItem<Transaction>(KEYS.TRANSACTIONS).filter((t) => t.id !== id)
  setItem(KEYS.TRANSACTIONS, transactions)
}

export function getTransactionsByMonth(year: number, month: number): Transaction[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}`
  return getTransactions().filter((t) => t.date.startsWith(prefix))
}

// Fixed Costs
export function getFixedCosts(): FixedCost[] {
  return getItem<FixedCost>(KEYS.FIXED_COSTS)
}

export function addFixedCost(data: Omit<FixedCost, "id" | "createdAt" | "updatedAt">): FixedCost {
  const fixedCosts = getFixedCosts()
  const newFc: FixedCost = { ...data, id: uuidv4(), createdAt: now(), updatedAt: now() }
  setItem(KEYS.FIXED_COSTS, [...fixedCosts, newFc])
  return newFc
}

export function updateFixedCost(id: string, data: Partial<Omit<FixedCost, "id" | "createdAt">>): FixedCost | null {
  const fixedCosts = getFixedCosts()
  const idx = fixedCosts.findIndex((f) => f.id === id)
  if (idx === -1) return null
  const updated = { ...fixedCosts[idx], ...data, updatedAt: now() }
  fixedCosts[idx] = updated
  setItem(KEYS.FIXED_COSTS, fixedCosts)
  return updated
}

export function deleteFixedCost(id: string): void {
  const fixedCosts = getFixedCosts().filter((f) => f.id !== id)
  setItem(KEYS.FIXED_COSTS, fixedCosts)
}

// Budgets
export function getBudgets(): Budget[] {
  return getItem<Budget>(KEYS.BUDGETS)
}

export function getBudgetByMonth(month: string): Budget | null {
  return getBudgets().find((b) => b.month === month) ?? null
}

export function saveBudget(data: Omit<Budget, "id" | "createdAt" | "updatedAt">): Budget {
  const budgets = getBudgets()
  const existing = budgets.find((b) => b.month === data.month)
  if (existing) {
    const updated = { ...existing, ...data, updatedAt: now() }
    setItem(KEYS.BUDGETS, budgets.map((b) => (b.id === existing.id ? updated : b)))
    return updated
  }
  const newBudget: Budget = { ...data, id: uuidv4(), createdAt: now(), updatedAt: now() }
  setItem(KEYS.BUDGETS, [...budgets, newBudget])
  return newBudget
}
