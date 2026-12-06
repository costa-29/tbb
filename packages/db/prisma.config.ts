import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: "postgresql://neondb_owner:npg_Y2B5TDmbnrRg@ep-holy-rain-b7tpogez-pooler.c-13.us-east-1.aws.neon.tech/tbb_db?sslmode=require&channel_binding=require&connect_timeout=15",
  },
});