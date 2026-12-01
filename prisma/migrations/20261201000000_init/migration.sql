-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "SiteData" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteData_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AnalyticsCount" (
    "date" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AnalyticsCount_pkey" PRIMARY KEY ("date","field")
);

-- CreateTable
CREATE TABLE "AnalyticsVisitor" (
    "date" TEXT NOT NULL,
    "hash" TEXT NOT NULL,

    CONSTRAINT "AnalyticsVisitor_pkey" PRIMARY KEY ("date","hash")
);

-- CreateTable
CREATE TABLE "AnalyticsSalt" (
    "date" TEXT NOT NULL,
    "salt" TEXT NOT NULL,

    CONSTRAINT "AnalyticsSalt_pkey" PRIMARY KEY ("date")
);

