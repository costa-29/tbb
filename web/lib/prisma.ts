import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_Y2B5TDmbnrRg@ep-holy-rain-b7tpogez-pooler.c-13.us-east-1.aws.neon.tech/tbb_db?sslmode=require&channel_binding=require&connect_timeout=15"
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma