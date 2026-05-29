import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  real,
  jsonb,
} from 'drizzle-orm/pg-core'

export const userProfiles = pgTable('user_profiles', {
  id: serial().primaryKey(),
  identityId: text('identity_id').notNull().unique(),
  email: text().notNull(),
  name: text().notNull().default(''),
  role: text().notNull().default('client'), // client | vip | master | courier | admin
  xp: integer().notNull().default(0),
  coins: integer().notNull().default(0),
  rank: text().notNull().default('Новачок'),
  dailyLoginStreak: integer('daily_login_streak').notNull().default(0),
  lastLoginDate: text('last_login_date'),
  lastName: text('last_name'),
  phone: text(),
  avatar: text(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const orders = pgTable('orders', {
  id: serial().primaryKey(),
  userId: integer('user_id').notNull().references(() => userProfiles.id),
  title: text().notNull(),
  description: text().notNull().default(''),
  status: text().notNull().default('pending'), // pending | printing | quality_check | shipping | delivered | cancelled
  material: text().notNull().default('PLA'),
  color: text().notNull().default('White'),
  quantity: integer().notNull().default(1),
  price: real().notNull().default(0),
  fileUrl: text('file_url'),
  fileName: text('file_name'),
  assignedMasterId: integer('assigned_master_id'),
  assignedCourierId: integer('assigned_courier_id'),
  trackingCode: text('tracking_code'),
  notes: text(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const marketplaceItems = pgTable('marketplace_items', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull().default(''),
  price: real().notNull(),
  material: text().notNull().default('PLA'),
  color: text().notNull(),
  category: text().notNull().default('decoration'),
  imageUrl: text('image_url'),
  inStock: boolean('in_stock').notNull().default(true),
  quantity: integer().notNull().default(1),
  createdBy: integer('created_by').references(() => userProfiles.id),
  createdAt: timestamp('created_at').defaultNow(),
})

export const chatMessages = pgTable('chat_messages', {
  id: serial().primaryKey(),
  userId: integer('user_id').notNull().references(() => userProfiles.id),
  userName: text('user_name').notNull(),
  content: text().notNull(),
  room: text().notNull().default('vip'), // vip | general
  createdAt: timestamp('created_at').defaultNow(),
})

export const quests = pgTable('quests', {
  id: serial().primaryKey(),
  userId: integer('user_id').notNull().references(() => userProfiles.id),
  questType: text('quest_type').notNull(), // flower_constructor | daily_print | first_order | etc
  progress: integer().notNull().default(0),
  maxProgress: integer('max_progress').notNull().default(1),
  completed: boolean().notNull().default(false),
  rewardXp: integer('reward_xp').notNull().default(50),
  rewardCoins: integer('reward_coins').notNull().default(10),
  claimedAt: timestamp('claimed_at'),
  createdAt: timestamp('created_at').defaultNow(),
})

export const notifications = pgTable('notifications', {
  id: serial().primaryKey(),
  userId: integer('user_id').notNull().references(() => userProfiles.id),
  title: text().notNull(),
  message: text().notNull(),
  type: text().notNull().default('info'), // info | success | warning | achievement
  read: boolean().notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
})
