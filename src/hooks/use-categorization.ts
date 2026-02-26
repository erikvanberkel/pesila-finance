import { useState, useCallback } from 'react'
import { applyRulesToTransactions } from '@/services/categorization-engine'

export function useCategorization() {
  const [isApplying, setIsApplying] = useState(false)

  const applyRules = useCallback(async (transactionIds?: string[]) => {
    setIsApplying(true)
    try {
      const result = await applyRulesToTransactions(transactionIds)
      return result
    } finally {
      setIsApplying(false)
    }
  }, [])

  return { applyRules, isApplying }
}
