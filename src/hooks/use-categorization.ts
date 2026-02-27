import { useState, useCallback } from 'react'
import { applyRulesToTransactions } from '@/services/categorization-engine'
import { useUIStore } from '@/stores/ui-store'

export function useCategorization() {
  const [isApplying, setIsApplying] = useState(false)
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const applyRules = useCallback(async (transactionIds?: string[]) => {
    if (!activeAccountId) return { categorized: 0, total: 0 }
    setIsApplying(true)
    try {
      const result = await applyRulesToTransactions(activeAccountId, transactionIds)
      return result
    } finally {
      setIsApplying(false)
    }
  }, [activeAccountId])

  return { applyRules, isApplying }
}
