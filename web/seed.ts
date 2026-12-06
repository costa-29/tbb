import { PrismaClient } from './generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = "postgresql://neondb_owner:npg_Y2B5TDmbnrRg@ep-holy-rain-b7tpogez-pooler.c-13.us-east-1.aws.neon.tech/tbb_db?sslmode=require&channel_binding=require&connect_timeout=15"
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // 1. Juma
  await prisma.user.upsert({
    where: { email: 'juma@builder.com' },
    update: {},
    create: {
      email: 'juma@builder.com',
      passwordHash: 'dummy_hash',
      fullName: 'Juma Mwanga',
      role: 'BUILDER',
      builderProfile: {
        create: {
          specialties: ['Masonry', 'Plumbing'],
          serviceAreas: ['Kinondoni', 'Ilala'],
          yearsExperience: 5,
          bio: 'Expert in residential construction.',
          dayRate: 50000,
          portfolioImages: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"]
        }
      }
    },
  })

  // 2. Hamisi
  await prisma.user.upsert({
    where: { email: 'hamisi@builder.com' },
    update: {},
    create: {
      email: 'hamisi@builder.com',
      passwordHash: 'dummy_hash',
      fullName: 'Hamisi Ali',
      role: 'BUILDER',
      builderProfile: {
        create: {
          specialties: ['Electrical', 'Solar Installation'],
          serviceAreas: ['Masaki', 'Oysterbay'],
          yearsExperience: 8,
          bio: 'Certified electrician for high-end homes.',
          dayRate: 70000,
          portfolioImages: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80"]
        }
      }
    },
  })

  // 3. Anna (Updated Image)
  await prisma.user.upsert({
    where: { email: 'anna@builder.com' },
    update: {
      builderProfile: {
        update: {
          portfolioImages: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"]
        }
      }
    },
    create: {
      email: 'anna@builder.com',
      passwordHash: 'dummy_hash',
      fullName: 'Anna Kimaro',
      role: 'BUILDER',
      builderProfile: {
        create: {
          specialties: ['Painting', 'Interior Design'],
          serviceAreas: ['Mikocheni', 'Mbezi'],
          yearsExperience: 3,
          bio: 'Modern finishes and color consulting.',
          dayRate: 45000,
          portfolioImages: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"]
        }
      }
    },
  })

  // 4. Dar Cement
  await prisma.user.upsert({
    where: { email: 'cement@supplier.com' },
    update: {},
    create: {
      email: 'cement@supplier.com',
      passwordHash: 'dummy_hash',
      fullName: 'Dar Cement Supplies',
      role: 'SUPPLIER',
      supplierProfile: {
        create: {
          companyName: 'Dar Cement Supplies Ltd',
          materialsSupplied: ['Cement', 'Sand', 'Gravel'],
          deliveryAreas: ['Dar es Salaam'],
          coverImage: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&q=80",
        }
      }
    },
  })

  // 5. Tanzania Steel (Updated Image)
  await prisma.user.upsert({
    where: { email: 'steel@supplier.com' },
    update: {
      supplierProfile: {
        update: {
          coverImage: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&q=80"
        }
      }
    },
    create: {
      email: 'steel@supplier.com',
      passwordHash: 'dummy_hash',
      fullName: 'Tanzania Steel Works',
      role: 'SUPPLIER',
      supplierProfile: {
        create: {
          companyName: 'Tanzania Steel Works',
          materialsSupplied: ['Rebar', 'Roofing Sheets', 'Metal Bars'],
          deliveryAreas: ['Dar es Salaam', 'Pwani'],
          coverImage: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&q=80",
        }
      }
    },
  })

  console.log('Database seeded successfully with new images!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })