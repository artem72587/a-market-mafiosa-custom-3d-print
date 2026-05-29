import { createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import { db } from '../../db/index.js'
import { marketplaceItems, userProfiles } from '../../db/schema.js'
import { eq, desc } from 'drizzle-orm'

export const getMarketplaceItems = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(marketplaceItems).where(eq(marketplaceItems.inStock, true)).orderBy(desc(marketplaceItems.createdAt))
})

export const createMarketplaceItem = createServerFn({ method: 'POST' })
  .validator((data: { title: string; description: string; price: number; material: string; color: string; category: string; quantity: number }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    const isMasterOrAdmin = user?.roles?.includes('admin') || user?.roles?.includes('master')
    if (!isMasterOrAdmin) throw new Error('Access denied')
    const profile = await db.select().from(userProfiles).where(eq(userProfiles.identityId, user!.id)).limit(1)
    const [item] = await db
      .insert(marketplaceItems)
      .values({ ...data, createdBy: profile[0]?.id })
      .returning()
    return item
  })
