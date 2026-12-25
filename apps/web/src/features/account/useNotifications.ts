import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  areNotificationsOn,
  keepNotifications,
  turnNotificationsOff,
  turnNotificationsOn,
} from './deviceNotifications'

const NOTIFICATIONS_KEY = ['notifications']

export function useNotifications() {
  const queryClient = useQueryClient()
  const { data: isOn } = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: areNotificationsOn,
    networkMode: 'always',
  })
  const turning = useMutation({
    networkMode: 'always',
    mutationFn: (on: boolean) => (on ? turnNotificationsOn() : turnNotificationsOff()),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })
  return {
    isOn: turning.isPending ? turning.variables : isOn,
    turn: turning.mutate,
    error: turning.error,
  }
}

export function useKeepNotifications(): void {
  useEffect(() => {
    void keepNotifications()
  }, [])
}
