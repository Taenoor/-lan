"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../DashboardLayout";
import {
  RefreshCw,
  TrendingUp,
  CircleDollarSign,
  ShoppingCart,
  Repeat,
  CalendarDays,
  AlertCircle,
  ShoppingBag,
  Package,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#6F91AA", "#A9BBC7", "#DCE6EC", "#B8C9D3", "#8295A1"];

function formatMoney(value) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getRevenueBuckets(orders, period) {
  const now = new Date();
  const buckets = [];

  const paidOrders = orders.filter(
    (order) =>
      String(order.paymentStatus || "").toLowerCase() === "paid" &&
      !Number.isNaN(new Date(order.createdAt).getTime())
  );

  if (period === "daily") {
    const earliestOrder = paidOrders.reduce((earliest, order) => {
      const date = new Date(order.createdAt);

      return !earliest || date < earliest ? date : earliest;
    }, null);

    const startDate = earliestOrder
      ? new Date(
          earliestOrder.getFullYear(),
          earliestOrder.getMonth(),
          earliestOrder.getDate()
        )
      : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

    const endDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    for (
      let date = new Date(startDate);
      date <= endDate;
      date.setDate(date.getDate() + 1)
    ) {
      const current = new Date(date);

      buckets.push({
        key: getDateKey(current),
        label: current.toLocaleDateString("en-PK", {
          month: "short",
          day: "numeric",
        }),
        fullDate: current.toLocaleDateString("en-PK", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        revenue: 0,
        orders: 0,
      });
    }
  }

  if (period === "weekly") {
    for (let i = 7; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(now.getDate() - i * 7);
      date.setDate(date.getDate() - date.getDay());
      date.setHours(0, 0, 0, 0);

      const end = new Date(date);
      end.setDate(date.getDate() + 7);
      end.setMilliseconds(-1);

      buckets.push({
        key: getDateKey(date),
        label: date.toLocaleDateString("en-PK", {
          month: "short",
          day: "numeric",
        }),
        start: date,
        end,
        revenue: 0,
        orders: 0,
      });
    }
  }

  if (period === "monthly") {
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-PK", { month: "short" }),
        year: date.getFullYear(),
        month: date.getMonth(),
        revenue: 0,
        orders: 0,
      });
    }
  }

  if (period === "yearly") {
    for (let i = 4; i >= 0; i--) {
      const year = now.getFullYear() - i;

      buckets.push({
        key: String(year),
        label: String(year),
        year,
        revenue: 0,
        orders: 0,
      });
    }
  }

  paidOrders.forEach((order) => {
    const date = new Date(order.createdAt);
    const amount = Number(order.total) || 0;

    let bucket;

    if (period === "daily") {
      bucket = buckets.find((item) => item.key === getDateKey(date));
    }

    if (period === "weekly") {
      bucket = buckets.find(
        (item) => date >= item.start && date <= item.end
      );
    }

    if (period === "monthly") {
      bucket = buckets.find(
        (item) =>
          item.year === date.getFullYear() &&
          item.month === date.getMonth()
      );
    }

    if (period === "yearly") {
      bucket = buckets.find((item) => item.year === date.getFullYear());
    }

    if (bucket) {
      bucket.revenue += amount;
      bucket.orders += 1;
    }
  });

  return buckets;
}

function MetricCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#8295A1]">{title}</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#293943]">
            {value}
          </h3>
        </div>

        <div className="rounded-xl bg-[#EAF1F5] p-3 text-[#6F91AA]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#8295A1]">{description}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm ${className}`}
    >
      <div className="mb-6">
        <h3 className="text-base font-semibold text-[#293943]">{title}</h3>
        <p className="mt-1 text-xs text-[#8295A1]">{subtitle}</p>
      </div>

      {children}
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full min-h-[220px] items-center justify-center text-sm text-[#8295A1]">
      No data available yet
    </div>
  );
}

export default function AnalyticsDashboard({ admin }) {
  const router = useRouter();

  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("daily");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAnalytics = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);

      try {
        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          router.push("/account");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load analytics data.");
        }

        const result = await response.json();

        if (result.success === false) {
          throw new Error(result.message || "Unable to load analytics data.");
        }

        setData(result.data || result);
        setLastUpdated(new Date());
        setError("");
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchAnalytics();

    const interval = setInterval(() => {
      fetchAnalytics();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  const orders = data?.orders || [];
  const metrics = data?.metrics || {};
  const productAnalytics = data?.productAnalytics || [];
  const products = data?.products || [];

  const revenueData = useMemo(
    () => getRevenueBuckets(orders, period),
    [orders, period]
  );

  const chartWidth = Math.max(650, revenueData.length * 85);

  const orderStatusData = useMemo(() => {
    const statuses = {};

    orders.forEach((order) => {
      const status = String(order.orderStatus || "Unknown")
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

      statuses[status] = (statuses[status] || 0) + 1;
    });

    return Object.entries(statuses).map(([name, value]) => ({
      name,
      value,
    }));
  }, [orders]);

  const topProducts = useMemo(
    () =>
      [...productAnalytics]
        .sort(
          (a, b) =>
            Number(b.unitsSold || 0) - Number(a.unitsSold || 0)
        )
        .slice(0, 6)
        .map((product) => ({
          name: product.name || "Unnamed product",
          unitsSold: Number(product.unitsSold) || 0,
          revenue: Number(product.revenue) || 0,
        })),
    [productAnalytics]
  );

  const customerData = useMemo(() => {
    const total = Number(metrics.totalCustomers) || 0;
    const returning = Number(metrics.returningCustomers) || 0;

    return [
      {
        name: "New customers",
        value: Math.max(total - returning, 0),
      },
      {
        name: "Returning customers",
        value: returning,
      },
    ];
  }, [metrics.totalCustomers, metrics.returningCustomers]);

  const totalSales = Number(metrics.totalSales) || 0;
  const totalOrders = Number(metrics.totalOrders) || orders.length;
  const averageOrderValue = Number(metrics.averageOrderValue) || 0;
  const repeatRate = Number(metrics.repeatCustomerRate) || 0;
  const paidOrders = Number(metrics.totalPaidOrders) || 0;
  const pendingOrders = Number(metrics.pendingOrders) || 0;

  return (
    <DashboardLayout
      admin={admin}
      title="Analytics"
      activePage="analytics"
      onRefresh={() => fetchAnalytics(true)}
      refreshing={refreshing}
    >
      <div className="mx-auto max-w-[1500px] space-y-7 px-5 py-8 md:px-8 md:py-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#8295A1]">
              BUSINESS OVERVIEW
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#293943] md:text-4xl">
              Store Analytics
            </h2>
            <p className="mt-2 text-sm text-[#8295A1]">
              Track your store performance and customer activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#8295A1]">
            <span className="flex items-center gap-2">
              <CalendarDays size={16} />
              Live store data
            </span>
            <span>
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString("en-PK", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : "Loading data"}
            </span>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              onClick={() => fetchAnalytics(true)}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid min-h-[300px] place-items-center">
            <div className="text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-[#6F91AA]"
              />
              <p className="mt-4 text-sm text-[#8295A1]">
                Loading your analytics...
              </p>
            </div>
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Total Revenue"
                value={formatMoney(totalSales)}
                description="Revenue recorded from paid orders"
                icon={CircleDollarSign}
              />

              <MetricCard
                title="Total Orders"
                value={totalOrders.toLocaleString("en-PK")}
                description={`${paidOrders} paid orders`}
                icon={ShoppingCart}
              />

              <MetricCard
                title="Average Order Value"
                value={formatMoney(averageOrderValue)}
                description="Average value per order"
                icon={TrendingUp}
              />

              <MetricCard
                title="Repeat Customer Rate"
                value={`${repeatRate.toFixed(1)}%`}
                description={`${Number(metrics.returningCustomers) || 0} returning customers`}
                icon={Repeat}
              />
            </section>

            <ChartCard
              title="Revenue Overview"
              subtitle="Revenue and paid orders over time"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-2xl font-semibold text-[#293943]">
                    {formatMoney(totalSales)}
                  </p>
                  <p className="mt-1 text-xs text-[#8295A1]">
                    Total recorded revenue
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 rounded-xl bg-[#F7FAFC] p-1">
                  {["daily", "weekly", "monthly", "yearly"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setPeriod(item)}
                      className={`rounded-lg px-3 py-2 text-xs capitalize transition ${
                        period === item
                          ? "bg-[#6F91AA] text-white shadow-sm"
                          : "text-[#71838F] hover:text-[#293943]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {period === "daily" && (
                <p className="mb-3 text-xs text-[#8295A1]">
                  Showing every day since your first paid order. Scroll
                  horizontally to view older dates.
                </p>
              )}

              <div className="w-full overflow-x-auto overflow-y-hidden">
                <div
                  className="h-[300px] w-[max(100%,var(--chart-width))] xl:w-full"
                  style={{ "--chart-width": `${chartWidth}px` }}
                >
                  {revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={revenueData}
                        margin={{ top: 15, right: 20, left: 5, bottom: 5 }}
                      >
                        <defs>
                          <linearGradient
                            id="revenueGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#6F91AA"
                              stopOpacity={0.25}
                            />
                            <stop
                              offset="100%"
                              stopColor="#6F91AA"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#E3EBF0"
                          strokeDasharray="4 4"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8295A1", fontSize: 11 }}
                          dy={10}
                          minTickGap={25}
                        />

                        <YAxis
                          scale="sqrt"
                          domain={[0, "auto"]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8295A1", fontSize: 11 }}
                          tickFormatter={(value) =>
                            new Intl.NumberFormat("en-PK", {
                              notation: "compact",
                              maximumFractionDigits: 1,
                            }).format(value)
                          }
                          width={55}
                        />

                        <Tooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E3EBF0",
                            fontSize: 12,
                          }}
                          labelFormatter={(label, payload) =>
                            payload?.[0]?.payload?.fullDate || label
                          }
                          formatter={(value, name) => [
                            name === "revenue"
                              ? formatMoney(value)
                              : value,
                            name === "revenue" ? "Revenue" : "Paid orders",
                          ]}
                        />

                        <Area
                          type="monotone"
                          dataKey="revenue"
                          name="revenue"
                          stroke="#6F91AA"
                          strokeWidth={2.5}
                          fill="url(#revenueGradient)"
                          dot={{
                            r: 3,
                            fill: "#6F91AA",
                            stroke: "#FFFFFF",
                            strokeWidth: 1.5,
                          }}
                          activeDot={{
                            r: 6,
                            fill: "#6F91AA",
                            stroke: "#FFFFFF",
                            strokeWidth: 2,
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart />
                  )}
                </div>
              </div>
            </ChartCard>

            <section className="grid gap-5 xl:grid-cols-2">
              <ChartCard
                title="Order Status"
                subtitle="How your orders are currently distributed"
              >
                <div className="grid min-h-[260px] grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <div className="h-[250px]">
                    {orderStatusData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={orderStatusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                          >
                            {orderStatusData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            contentStyle={{
                              borderRadius: 12,
                              border: "1px solid #E3EBF0",
                              fontSize: 12,
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyChart />
                    )}
                  </div>

                  <div className="space-y-4">
                    {orderStatusData.map((item, index) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="text-sm text-[#71838F]">
                            {item.name}
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-[#293943]">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </ChartCard>

              <ChartCard
                title="Customer Insights"
                subtitle="New and returning customer breakdown"
              >
                <div className="grid min-h-[260px] grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <div className="h-[250px]">
                    {customerData.some((item) => item.value > 0) ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={customerData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                          >
                            <Cell fill="#A9BBC7" />
                            <Cell fill="#6F91AA" />
                          </Pie>

                          <Tooltip
                            contentStyle={{
                              borderRadius: 12,
                              border: "1px solid #E3EBF0",
                              fontSize: 12,
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyChart />
                    )}
                  </div>

                  <div className="space-y-5">
                    {customerData.map((item, index) => (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-sm text-[#71838F]">
                            {item.name}
                          </span>
                          <span className="text-sm font-semibold text-[#293943]">
                            {item.value}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#EAF1F5]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${
                                Number(metrics.totalCustomers) > 0
                                  ? (item.value /
                                      Number(metrics.totalCustomers)) *
                                    100
                                  : 0
                              }%`,
                              backgroundColor: COLORS[index],
                            }}
                          />
                        </div>
                      </div>
                    ))}

                    <p className="border-t border-[#E3EBF0] pt-4 text-xs text-[#8295A1]">
                      {Number(metrics.totalCustomers) || 0} total customers
                    </p>
                  </div>
                </div>
              </ChartCard>
            </section>

            <ChartCard
              title="Best-Selling Products"
              subtitle="Products ranked by units sold"
            >
              <div className="w-full overflow-x-auto overflow-y-hidden">
                <div className="h-[300px] min-w-[650px] sm:min-w-[750px] xl:min-w-0 xl:w-full">
                  {topProducts.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={topProducts}
                        margin={{ top: 5, right: 5, left: 0, bottom: 35 }}
                      >
                        <CartesianGrid
                          stroke="#E3EBF0"
                          strokeDasharray="4 4"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8295A1", fontSize: 10 }}
                          angle={-20}
                          textAnchor="end"
                          interval={0}
                        />

                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8295A1", fontSize: 11 }}
                          allowDecimals={false}
                        />

                        <Tooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E3EBF0",
                            fontSize: 12,
                          }}
                          formatter={(value) => [value, "Units sold"]}
                        />

                        <Bar
                          dataKey="unitsSold"
                          fill="#6F91AA"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart />
                  )}
                </div>
              </div>
            </ChartCard>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-2xl border border-[#E3EBF0] bg-[#EAF1F5] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#6F91AA]">Pending Orders</p>
                  <ShoppingBag size={19} className="text-[#6F91AA]" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-[#293943]">
                  {pendingOrders}
                </p>
                <p className="mt-2 text-xs text-[#71838F]">
                  Orders awaiting completion
                </p>
              </div>

              <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#8295A1]">Total Products</p>
                  <Package size={19} className="text-[#6F91AA]" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-[#293943]">
                  {Number(metrics.totalProducts) || products.length}
                </p>
                <p className="mt-2 text-xs text-[#8295A1]">
                  Products in your store
                </p>
              </div>

              <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#8295A1]">Paid Orders</p>
                  <CircleDollarSign size={19} className="text-[#6F91AA]" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-[#293943]">
                  {paidOrders}
                </p>
                <p className="mt-2 text-xs text-[#8295A1]">
                  Successfully paid orders
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}