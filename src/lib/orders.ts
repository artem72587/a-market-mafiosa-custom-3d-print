import { createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import { db } from '../../db/index.js'
import { orders, userProfiles } from '../../db/schema.js'
import { eq, desc } from 'drizzle-orm'

export const getMyOrders = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  if (!user) return []
  const profile = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.identityId, user.id))
    .limit(1)
  if (!profile[0]) return []
  return db.select().from(orders).where(eq(orders.userId, profile[0].id)).orderBy(desc(orders.createdAt))
})

export const getAllOrders = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  const isStaff = user?.roles?.includes('admin') || user?.roles?.includes('master') || user?.roles?.includes('courier')
  if (!isStaff) throw new Error('Access denied')
  return db.select().from(orders).orderBy(desc(orders.createdAt))
})

export const createOrder = createServerFn({ method: 'POST' })
  .validator((data: { title: string; description?: string; material: string; color: string; quantity: number; price: number; fileName?: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Not authenticated')
    const profile = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.identityId, user.id))
      .limit(1)
    if (!profile[0]) throw new Error('Profile not found')

    const trackingCode = 'XP' + Date.now().toString(36).toUpperCase()
    const [order] = await db
      .insert(orders)
      .values({
        userId: profile[0].id,
        title: data.title,
        description: data.description ?? '',
        material: data.material,
        color: data.color,
        quantity: data.quantity,
        price: data.price,
        fileName: data.fileName,
        trackingCode,
      })
      .returning()

    // Award XP for order
    await db
      .update(userProfiles)
      .set({ xp: profile[0].xp + 25, coins: profile[0].coins + 15, updatedAt: new Date() })
      .where(eq(userProfiles.id, profile[0].id))

    return order
  })

export const updateOrderStatus = createServerFn({ method: 'POST' })
  .validator((data: { orderId: number; status: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Not authenticated')
    const [order] = await db
      .update(orders)
      .set({ status: data.status, updatedAt: new Date() })
      .where(eq(orders.id, data.orderId))
      .returning()
    return order
  })
