import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AdminNotificationsContext = createContext(undefined)

export function AdminNotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [toast, setToast] = useState(null)
  const audioRef = useRef(null)

  useEffect(() => {
    audioRef.current = new Audio('/notification.mp3')
    // Replace the URL above with your own notification sound file if you have one —
    // see the note below the code for how to use a local file instead.
  }, [])

  useEffect(() => {
    const channel = supabase
      .channel('admin-new-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const order = payload.new
          setNotifications((prev) => [
            { id: order.id, orderNumber: order.order_number, customerName: order.full_name, total: order.total, read: false, createdAt: order.created_at },
            ...prev,
          ])
          setToast({ id: Date.now(), orderId: order.id, message: `New order #${order.order_number} — ₹${order.total}` })
          setTimeout(() => setToast(null), 4000)

          audioRef.current?.play().catch(() => {
            // Browsers block autoplay until the user has interacted with the page at least
            // once — this catch just prevents a console error on the very first load.
          })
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