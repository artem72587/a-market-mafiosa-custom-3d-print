import { createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import { db } from '../../db/index.js'
import { userProfiles } from '../../db/schema.js'
import { eq } from 'drizzle-orm'

const RANKS = [
  { name: 'Новачок', minXp: 0 },
  { name: 'Учень', minXp: 100 },
  { name: 'Майстер', minXp: 500 },
  { name: 'Експерт', minXp: 1500 },
  { name: 'Легенда', minXp: 5000 },
  { name: 'Титан', minXp: 15000 },
]

function getRank(xp: number) {
  let rank = RANKS[0].name
  for (const r of RANKS) {
    if (xp >= r.minXp) rank = r.name
  }
  return rank
}

export const getMyProfile = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  if (!user) return null

  const existing = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.identityId, user.id))
    .limit(1)

  if (existing.length > 0) {
    const profile = existing[0]
    // Check daily login bonus
    const today = new Date().toISOString().split('T')[0]
    if (profile.lastLoginDate !== today) {
      const streak = profile.dailyLoginStreak + 1
      const bonusCoins = Math.min(streak * 5, 50)
      const bonusXp = Math.min(streak * 10, 100)
      const newXp = profile.xp + bonusXp
      const [updated] = await db
        .update(userProfiles)
        .set({
          lastLoginDate: today,
          dailyLoginStreak: streak,
          coins: profile.coins + bonusCoins,
          xp: newXp,
          rank: getRank(newXp),
          updatedAt: new Date(),
        })
        .where(eq(userProfiles.id, profile.id))
        .returning()
      return updated
    }
    return profile
  }

  // Create new profile
  const isAdmin = user.email === 'admin@xaski.com' || user.roles?.includes('admin')
  const today = new Date().toISOString().split('T')[0]
  const meta = user.userMetadata ?? {}
  const [created] = await db
    .insert(userProfiles)
    .values({
      identityId: user.id,
      email: user.email,
      name: user.name || user.email.split('@')[0],
      lastName: (meta.last_name as string) || null,
      phone: (meta.phone as string) || null,
      role: isAdmin ? 'admin' : 'client',
      xp: 10,
      coins: 50,
      lastLoginDate: today,
      dailyLoginStreak: 1,
    })
    .returning()
  return created
})

async function requireAdminProfile(userId: string) {
  const rows = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.identityId, userId))
    .limit(1)
  if (!rows.length || rows[0].role !== 'admin') throw new Error('Admin required')
  return rows[0]
}

export const getAllUsers = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await getUser()
  if (!user) throw new Error('Authentication required')
  await requireAdminProfile(user.id)
  return db.select().from(userProfiles)
})

export const updateUserRole = createServerFn({ method: 'POST' })
  .validator((data: { userId: number; role: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Authentication required')
    await requireAdminProfile(user.id)
    const [updated] = await db
      .update(userProfiles)
      .set({ role: data.role, updatedAt: new Date() })
      .where(eq(userProfiles.id, data.userId))
      .returning()
    return updated
  })

export const updateMyProfile = createServerFn({ method: 'POST' })
  .validator((data: { lastName?: string; phone?: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Authentication required')
    const [updated] = await db
      .update(userProfiles)
      .set({
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.identityId, user.id))
      .returning()
    return updated
  })

export const claimAdmin = createServerFn({ method: 'POST' })
  .validator((data: { code: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser()
    if (!user) throw new Error('Authentication required')

    if (data.code !== 'xaski2014') throw new Error('Невірний код')

    const existing = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.identityId, user.id))
      .limit(1)
    if (!existing.length) throw new Error('Профіль не знайдено')

    const admins = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.role, 'admin'))
      .limit(1)
    if (admins.length > 0) throw new Error('Адмін вже існує')

    const [updated] = await db
      .update(userProfiles)
      .set({ role: 'admin', updatedAt: new Date() })
      .where(eq(userProfiles.id, existing[0].id))
      .returning()
    return updated
  })
