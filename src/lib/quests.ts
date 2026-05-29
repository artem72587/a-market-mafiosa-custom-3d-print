import { createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import { db } from '../../db/index.js'
import { quests, userProfiles } from '../../db/schema.js'
import { eq, and } from 'drizzle-orm'

const QUEST_DEFS = [
  { questType: 'flower_constructor', maxProgress: 5, rewardXp: 200, rewardCoins: 100, label: 'Конструктор квітів', description: 'Замовте 5 квіткових моделей' },
  { questType: 'daily_login_7', maxProgress: 7, rewardXp: 150, rewardCoins: 75, label: '7-денна серія', description: 'Входьте 7 днів поспіль' },
  { questType: 'first_order', maxProgress: 1, rewardXp: 50, rewardCoins: 25, label: 'Перше замовлення', description: 'Розмістіть своє перше замовлення' },
  { questType: 'vip_member', maxProgress: 1, rewardXp: 300, rewardCoins: 200, label: 'VIP Статус', description: 'Отримайте VIP-статус' },
]

export const getMyQuests = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  if (!user) return []
  const profile = await db.select().from(userProfiles).where(eq(userProfiles.identityId, user.id)).limit(1)
  if (!profile[0]) return []

  const existing = await db.select().from(quests).where(eq(quests.userId, profile[0].id))
  const existingTypes = new Set(existing.map((q) => q.questType))

  // Create missing quests
  const toCreate = QUEST_DEFS.filter((d) => !existingTypes.has(d.questType))
  if (toCreate.length > 0) {
    await db.insert(quests).values(toCreate.map((d) => ({ userId: profile[0].id, ...d })))
  }

  const all = await db.select().from(quests).where(eq(quests.userId, profile[0].id))
  return all.map((q) => {
    const def = QUEST_DEFS.find((d) => d.questType === q.questType)
    return { ...q, label: def?.label ?? q.questType, description: def?.description ?? '' }
  })
})

export const claimQuestReward = createServerFn({ method: 'POST' })
  .validator((data: { questId: number }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Not authenticated')
    const profile = await db.select().from(userProfiles).where(eq(userProfiles.identityId, user.id)).limit(1)
    if (!profile[0]) throw new Error('Profile not found')

    const quest = await db
      .select()
      .from(quests)
      .where(and(eq(quests.id, data.questId), eq(quests.userId, profile[0].id)))
      .limit(1)

    if (!quest[0]) throw new Error('Quest not found')
    if (!quest[0].completed) throw new Error('Quest not completed')
    if (quest[0].claimedAt) throw new Error('Already claimed')

    await db.update(quests).set({ claimedAt: new Date() }).where(eq(quests.id, data.questId))
    await db
      .update(userProfiles)
      .set({
        xp: profile[0].xp + quest[0].rewardXp,
        coins: profile[0].coins + quest[0].rewardCoins,
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.id, profile[0].id))

    return { success: true }
  })
