import { Suspense } from "react";
import {
  getDashboardChartData,
  getDashboardOrdersStatus,
  getRecentOrders,
} from "@/get-api-data/dashboard";
import { cacheLife } from 'next/cache';
import DashboardArea from "../_components/DashboardArea";
import RecentOrders from "../_components/RecentOrders";

async function getCachedOrdersStatus() {
  'use cache'
  cacheLife('seconds')
  return getDashboardOrdersStatus()
}

async function getCachedChartData() {
  'use cache'
  cacheLife('minutes')
  return getDashboardChartData()
}

async function getCachedRecentOrders() {
  'use cache'
  cacheLife('seconds')
  return getRecentOrders()
}

async function DashboardContent() {
  const [dashboardStates, dashboardChartData, recentOrdersData] =
    await Promise.all([
      getCachedOrdersStatus(),
      getCachedChartData(),
      getCachedRecentOrders(),
    ])

  return (
    <>
      <DashboardArea chartData={dashboardChartData} dashboardStates={dashboardStates} />
      <RecentOrders orders={recentOrdersData} />
    </>
  )
}

function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6" role="status" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-28 rounded-xl bg-[#f3f4f6]" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-[#f3f4f6]" />
      <div className="h-64 rounded-xl bg-[#f3f4f6]" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
