import { createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import { db } from '../../db/index.js'
import { chatMessages, userProfiles } from '../../db/schema.js'
import { eq, desc } from 'drizzle-orm'

export const getVipMessages = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')
  const profile = await db.select().from(userProfiles).where(eq(userProfiles.identityId, user.id)).limit(1)
  const isVip = profile[0]?.role === 'vip' || profile[0]?.role === 'admin'
  if (!isVip) throw new Error('VIP access required')
  return db.select().from(chatMessages).where(eq(chatMessages.room, 'vip')).orderBy(desc(chatMessages.createdAt)).limit(50)
})

export const sendVipMessage = createServerFn({ method: 'POST' })
  .validator((data: { content: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Not authenticated')
    const profile = await db.select().from(userProfiles).where(eq(userProfiles.identityId, user.id)).limit(1)
    const isVip = profile[0]?.role === 'vip' || profile[0]?.role === 'admin'
    if (!isVip) throw new Error('VIP access required')
    const [msg] = await db
      .insert(chatMessages)
      .values({ userId: profile[0].id, userName: profile[0].name, content: data.content, room: 'vip' })
      .returning()
    return msg
  })
