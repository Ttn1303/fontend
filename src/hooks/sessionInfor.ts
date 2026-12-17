import { useEffect, useState } from 'react'

function useSessionStorage<T>(key: string, init: T | null) {
  const [storedValue, setStoredValue] = useState<T>(init as T)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const item = window.sessionStorage.getItem(key)
    try {
      setStoredValue(item ? JSON.parse(item) : (init as T))
    } catch {
      setStoredValue(init as T)
    }
  }, [key])

  const setValue = (value: T | ((val: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value

    setStoredValue(valueToStore)
    if (typeof window !== 'undefined')
      window.sessionStorage.setItem(key, JSON.stringify(valueToStore))
  }

  return [storedValue, setValue] as const
}

export default useSessionStorage
