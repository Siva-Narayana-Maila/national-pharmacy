import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

const AdminNotificationsContext = createContext(undefined)

export function AdminNotificationsProvider({ children }) {
  const { isAdmin } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [toast, setToast] = useState(null)
  const audioRef = useRef(null)
  const hasFetchedBacklog = useRef(false)

  useEffect(() => {
    audioRef.current = new Audio('/notification.mp3')
  }, [])

  function addNotification(order) {
    setNotifications((prev) => {
      if (prev.some((n) => n.id === order.id)) return prev
      return [
        {
          id: order.id,
          orderNumber: order.order_number,
          customerName: order.full_name,
          total: order.total,
          read: false,
          createdAt: order.created_at,
        },
        ...prev,
      ]
    })
  }

  useEffect(() => {
    if (!isAdmin || hasFetchedBacklog.current) return
    hasFetchedBacklog.current = true

    async function loadBacklog() {
      const { data, error } = await supabase
        .from('orders')
        .select('id, order_number, full_name, total, created_at')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        data.forEach(addNotification)
        setToast({
          id: Date.now(),
          orderId: data[0].id,
          message: data.length === 1
            ? `1 order is waiting for review`
            : `${data.length} orders are waiting for review`,
        })
        setTimeout(() => setToast(null), 5000)
      }
    }

    loadBacklog()
  }, [isAdmin])

  useEffect(() => {
    const channel = supabase
      .channel('admin-new-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const order = payload.new
          addNotification(order)
          setToast({ id: Date.now(), orderId: order.id, message: `New order #${order.order_number} — ₹${order.total}` })
          setTimeout(() => setToast(null), 4000)

          audioRef.current?.play().catch(() => {})
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  useEffect(() => {
    const channel = supabase
      .channel('admin-order-status-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          const order = payload.new
          if (order.status !== 'pending') {
            setNotifications((prev) => prev.filter((n) => n.id !== order.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function clearAll() {
    setNotifications([])
  }

  return (
    <AdminNotificationsContext.Provider value={{ notifications, unreadCount, toast, markAllRead, clearAll }}>
      {children}
    </AdminNotificationsContext.Provider>
  )
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationsContext)
  if (ctx === undefined) throw new Error('useAdminNotifications must be used within AdminNotificationsProvider')
  return ctx
}