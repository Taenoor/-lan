"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Users,
  Package,
  ChartNoAxesCombined,
  CircleDollarSign,
  Clock3,
  TrendingUp,
  Activity,
  CalendarDays,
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
import DashboardLayout from "./DashboardLayout";

const COLORS = ["#6F91AA", "#A9C0D1", "#DCE6EC", "#A8BAC7"];

function formatMoney(value, currency = "PKR") {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: String(currency || "PKR").toUpperCase(),
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getChartBuckets(orders, period) {
  const now = new Date();
  const buckets = [];

  if (period === "daily") {
    for (let i = 6; i >= 0; i--) {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - i);

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      buckets.push({
        key: start.toDateString(),
        start,
        end,
        label: start.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        sales: 0,
        orders: 0,
      });
    }
  } else if (period === "weekly") {
    const currentWeek = new Date(now);
    currentWeek.setHours(0, 0, 0, 0);
    currentWeek.setDate(currentWeek.getDate() - currentWeek.getDay());

    for (let i = 5; i >= 0; i--) {
      const start = new Date(currentWeek);
      start.setDate(start.getDate() - i * 7);

      const end = new Date(start);
      end.setDate(end.getDate() + 7);

      buckets.push({
        key: start.toDateString(),
        start,
        end,
        label: start.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
        }),
        sales: 0,
        orders: 0,
      });
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);

      buckets.push({
        key: `${start.getFullYear()}-${start.getMonth()}`,
        start,
        end,
        label: start.toLocaleDateString("en-US", {
          month: "short",
        }),
        sales: 0,
        orders: 0,
      });
    }
  }

  orders.forEach((order) => {
    if (!order.createdAt) return;

    const date = new Date(order.createdAt);

    if (Number.isNaN(date.getTime())) return;

    const bucket = buckets.find(
      (item) => date >= item.start && date < item.end
    );

    if (!bucket) return;

    bucket.orders += 1;

    if (order.paymentStatus === "paid") {
      bucket.sales += Number(order.total || 0);
    }
  });

  return buckets.map(({ key, start, end, ...item }) => item);
}

function getCustomerData(orders) {
  const customers = new Map();

  orders.forEach((order) => {
    const email = order.customerEmail?.trim().toLowerCase();

    if (!email) return;

    customers.set(email, (customers.get(email) || 0) + 1);
  });

  let returning = 0;

  customers.forEach((count) => {
    if (count > 1) returning += 1;
  });

  const total = customers.size;

  return [
    { name: "First-time", value: total - returning },
    { name: "Returning", value: returning },
  ].filter((item) => item.value > 0);
}

function StatusPill({ status }) {
  const styles = {
    paid: "bg-[#EAF0E4] text-[#607448]",
    pending: "bg-[#F7F0DF] text-[#A17D36]",
    confirmed: "bg-[#EAF0E4] text-[#607448]",
    processing: "bg-[#EEF0F5] text-[#68758E]",
    shipped: "bg-[#EEF0F5] text-[#68758E]",
    delivered: "bg-[#EAF0E4] text-[#607448]",
    cancelled: "bg-[#F7E9E7] text-[#A35F56]",
    failed: "bg-[#F7E9E7] text-[#A35F56]",
    refunded: "bg-[#F0EBF5] text-[#806B9B]",
  };

  const normalized = String(status || "unknown").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold capitalize ${
        styles[normalized] || "bg-[#EAF0F4] text-[#71838F]"
      }`}
    >
      {normalized}
    </span>
  );
}

function MetricCard({ label, value, detail, icon: Icon, featured = false }) {
  return (
    <div
      className={`min-w-0 rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-md ${
        featured
          ? "border-[#6F91AA] bg-[#6F91AA] text-white"
          : "border-[#E3EBF0] bg-white text-[#293943]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
            featured ? "text-white/70" : "text-[#8295A1]"
          }`}
        >
          {label}
        </p>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            featured ? "bg-white/15" : "bg-[#EAF1F5] text-[#6F91AA]"
          }`}
        >
          <Icon size={17} strokeWidth={1.6} />
        </div>
      </div>

      <p className="mt-4 truncate font-serif text-3xl">{value}</p>

      <p
        className={`mt-2 text-[11px] ${
          featured ? "text-white/70" : "text-[#8295A1]"
        }`}
      >
        {detail}
      </p>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 shadow-lg">
      <p className="mb-2 text-xs font-semibold text-[#293943]">{label}</p>

      {payload.map((item) => (
        <div
          key={item.dataKey}
          className="flex items-center gap-2 py-1 text-[11px] text-[#71838F]"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />

          <span>
            {item.name}:{" "}
            {item.dataKey === "sales"
              ? formatMoney(item.value)
              : Number(item.value || 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyChart({ message = "No data available yet." }) {
  return (
    <div className="flex h-[260px] flex-col items-center justify-center text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF1F5] text-[#6F91AA]">
        <ChartNoAxesCombined size={21} />
      </div>

      <p className="text-xs text-[#8295A1]">{message}</p>
    </div>
  );
}

function SalesChart({ orders }) {
  const [period, setPeriod] = useState("monthly");

  const buckets = useMemo(
    () => getChartBuckets(orders, period),
    [orders, period]
  );

  const hasSales = buckets.some((item) => item.sales > 0);
  const hasOrders = buckets.some((item) => item.orders > 0);

  const totalSales = buckets.reduce((sum, item) => sum + item.sales, 0);
  const totalOrders = buckets.reduce((sum, item) => sum + item.orders, 0);

  return (
    <section
      id="analytics"
      className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8295A1]">
            Performance overview
          </p>

          <h2 className="mt-2 font-serif text-2xl text-[#293943]">
            Sales & orders
          </h2>

          <p className="mt-1 text-xs text-[#8295A1]">
            Paid revenue and all placed orders
          </p>
        </div>

        <div className="flex rounded-full bg-[#EDF3F7] p-1">
          {["daily", "weekly", "monthly"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`rounded-full px-3 py-2 text-[10px] font-medium capitalize transition ${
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

      <div className="mt-6 flex flex-wrap gap-5 text-xs text-[#71838F]">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#6F91AA]" />
          Paid sales
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B8C9D4]" />
          Orders
        </div>
      </div>

      {hasSales || hasOrders ? (
        <div className="mt-5 h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={buckets}
              margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="elanSalesGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#6F91AA" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6F91AA" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#E8EFF4"
                strokeDasharray="4 5"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                tick={{ fill: "#8295A1", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />

              <YAxis
                yAxisId="sales"
                tick={{ fill: "#8295A1", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
                }
              />

              <YAxis
                yAxisId="orders"
                orientation="right"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                hide
              />

              <Tooltip content={<ChartTooltip />} />

              <Area
                yAxisId="sales"
                type="monotone"
                dataKey="sales"
                name="Paid sales"
                stroke="#6F91AA"
                strokeWidth={2.5}
                fill="url(#elanSalesGradient)"
                activeDot={{
                  r: 5,
                  fill: "#6F91AA",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={1100}
                animationEasing="ease-out"
              />

              <Area
                yAxisId="orders"
                type="monotone"
                dataKey="orders"
                name="Orders"
                stroke="#B8C9D4"
                strokeWidth={2.5}
                fill="none"
                activeDot={{
                  r: 5,
                  fill: "#B8C9D4",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={1100}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChart message="Sales and order activity will appear here." />
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F1F6F9] p-4">
          <p className="text-[10px] uppercase tracking-wider text-[#8295A1]">
            Paid revenue
          </p>

          <p className="mt-2 font-serif text-xl text-[#293943]">
            {formatMoney(totalSales)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F1F6F9] p-4">
          <p className="text-[10px] uppercase tracking-wider text-[#8295A1]">
            Orders placed
          </p>

          <p className="mt-2 font-serif text-xl text-[#293943]">
            {totalOrders.toLocaleString()}
          </p>
        </div>
      </div>
    </section>
  );
}

function ProductPerformance({ products }) {
  const chartProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0))
        .slice(0, 6)
        .map((product) => ({
          name:
            product.name?.length > 17
              ? `${product.name.slice(0, 17)}…`
              : product.name,
          revenue: Number(product.revenue || 0),
          unitsSold: Number(product.unitsSold || 0),
        })),
    [products]
  );

  const hasSales = chartProducts.some((product) => product.revenue > 0);

  return (
    <section className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
          Product analytics
        </p>

        <h2 className="mt-2 font-serif text-2xl text-[#293943]">
          Best-selling products
        </h2>

        <p className="mt-1 text-xs text-[#8295A1]">
          Ranked by paid product revenue
        </p>
      </div>

      {hasSales ? (
        <div className="mt-6 h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartProducts}
              layout="vertical"
              margin={{ top: 0, right: 12, left: 8, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#E8EFF4"
                strokeDasharray="4 5"
                horizontal={false}
              />

              <XAxis
                type="number"
                tick={{ fill: "#8295A1", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
                }
              />

              <YAxis
                type="category"
                dataKey="name"
                width={105}
                tick={{ fill: "#71838F", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value, name) => [
                  name === "Revenue" ? formatMoney(value) : value,
                  name,
                ]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E3EBF0",
                  fontSize: 11,
                }}
              />

              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#6F91AA"
                radius={[0, 7, 7, 0]}
                maxBarSize={22}
                isAnimationActive
                animationDuration={1100}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChart message="Product sales will appear after paid orders." />
      )}
    </section>
  );
}

function CustomerAnalytics({ orders }) {
  const customerData = useMemo(() => getCustomerData(orders), [orders]);

  const totalCustomers = customerData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const returningCustomers =
    customerData.find((item) => item.name === "Returning")?.value || 0;

  const repeatRate =
    totalCustomers > 0 ? (returningCustomers / totalCustomers) * 100 : 0;

  return (
    <section
      id="customers"
      className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
          Customer insights
        </p>

        <h2 className="mt-2 font-serif text-2xl text-[#293943]">
          Customer loyalty
        </h2>

        <p className="mt-1 text-xs text-[#8295A1]">
          Based on customer order history
        </p>
      </div>

      {totalCustomers > 0 ? (
        <>
          <div className="relative mt-3 h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  stroke="none"
                  isAnimationActive
                  animationDuration={1100}
                  animationEasing="ease-out"
                >
                  {customerData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]} />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value, name) => [`${value} customers`, name]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E3EBF0",
                    fontSize: 11,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-serif text-3xl text-[#293943]">
                {totalCustomers}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#8295A1]">
                Customers
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {customerData.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 text-[#71838F]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  {item.name}
                </div>

                <span className="font-semibold text-[#354752]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-[#F1F6F9] p-4">
            <p className="text-[10px] uppercase tracking-wider text-[#8295A1]">
              Repeat customer rate
            </p>

            <p className="mt-1 font-serif text-2xl text-[#6F91AA]">
              {repeatRate.toFixed(1)}%
            </p>
          </div>
        </>
      ) : (
        <EmptyChart message="Customer insights will appear after paid orders." />
      )}
    </section>
  );
}

function ProductImage({ src, alt, className = "" }) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#EAF0F4] text-[#91A2AC] ${className}`}
      >
        <Package size={20} strokeWidth={1.3} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F1F6F9] ${className}`}>
      <Image
        src={src}
        alt={alt || "Product"}
        fill
        sizes="(max-width: 640px) 50vw, 300px"
        quality={100}
        className="object-cover"
      />
    </div>
  );
}

function ProductGrid({ products }) {
  return (
    <section
      id="products"
      className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
            Store collection
          </p>

          <h2 className="mt-2 font-serif text-2xl text-[#293943]">
            Featured products
          </h2>
        </div>

        <Link
          href="/admin/products"
          className="text-[10px] font-semibold uppercase tracking-wider text-[#6F91AA] hover:underline"
        >
          View all
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#8295A1]">
          No products found.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3">
          {products.slice(0, 6).map((product) => (
            <div
              key={product.id}
              className="rounded-xl border border-[#E7EEF3] p-3"
            >
              <ProductImage
                src={product.image}
                alt={product.name}
                className="aspect-square w-full rounded-lg"
              />

              <p className="mt-3 truncate text-xs font-semibold text-[#354752]">
                {product.name}
              </p>

              <p className="mt-1 text-xs text-[#71838F]">
                {formatMoney(product.price)}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[9px] capitalize text-[#8295A1]">
                  {product.category}
                </span>

                <span className="flex items-center gap-1 text-[9px] text-[#6F91AA]">
                  <TrendingUp size={11} />
                  {product.unitsSold || 0} sold
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function OrdersTable({ orders }) {
  return (
    <section
      id="orders"
      className="overflow-hidden rounded-2xl border border-[#E3EBF0] bg-white shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
            Latest activity
          </p>

          <h2 className="mt-2 font-serif text-2xl text-[#293943]">
            Recent orders
          </h2>
        </div>

        <Link
          href="/admin/orders"
          className="text-[10px] font-semibold uppercase tracking-wider text-[#6F91AA] hover:underline"
        >
          View all
        </Link>
      </div>

      {orders.length === 0 ? (
        <p className="px-6 pb-8 text-sm text-[#8295A1]">
          No orders have been placed yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="border-y border-[#E7EEF3] bg-[#F7FAFC] text-[9px] uppercase tracking-wider text-[#8295A1]">
                <th className="px-5 py-3 font-semibold">Order ID</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Payment</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>

            <tbody>
              {orders.slice(0, 7).map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-[#EDF2F5] last:border-0"
                >
                  <td className="px-5 py-4 text-[10px] font-semibold text-[#6F91AA]">
                    #{String(order.orderNumber || "").slice(-7)}
                  </td>

                  <td className="max-w-[130px] truncate px-3 py-4 text-[10px] text-[#354752]">
                    {order.customerName}
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-[10px] text-[#8295A1]">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="px-3 py-4">
                    <StatusPill status={order.paymentStatus} />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right text-[10px] font-semibold text-[#354752]">
                    {formatMoney(order.total, order.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function RecentActivity({ orders }) {
  return (
    <section className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
          Order overview
        </p>

        <h2 className="mt-2 font-serif text-2xl text-[#293943]">
          Recent activity
        </h2>
      </div>

      <div className="mt-5 space-y-4">
        {orders.slice(0, 4).map((order) => (
          <div
            key={order.id}
            className="flex items-start justify-between gap-3 border-b border-[#E7EEF3] pb-4 last:border-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#354752]">
                {order.customerName}
              </p>

              <p className="mt-1 text-[10px] text-[#8295A1]">
                #{String(order.orderNumber || "").slice(-7)} ·{" "}
                {formatDate(order.createdAt)}
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                <StatusPill status={order.orderStatus} />

                <span className="rounded-full bg-[#EAF0F4] px-2.5 py-1 text-[9px] capitalize text-[#71838F]">
                  {order.paymentMethod}
                </span>
              </div>
            </div>

            <p className="shrink-0 text-xs font-semibold text-[#354752]">
              {formatMoney(order.total, order.currency)}
            </p>
          </div>
        ))}

        {orders.length === 0 && (
          <p className="py-5 text-sm text-[#8295A1]">No recent activity.</p>
        )}
      </div>
    </section>
  );
}

export default function AdminDashboard({ admin, data: initialData }) {
  const router = useRouter();

  const [data, setData] = useState(initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(
    initialData?.updatedAt || new Date().toISOString()
  );
  const [error, setError] = useState("");

  const refreshDashboard = useCallback(
    async (showLoader = false) => {
      if (showLoader) setRefreshing(true);

      try {
        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          router.push("/account");
          return;
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to refresh dashboard.");
        }

        setData(result.data);
        setLastUpdated(result.updatedAt || new Date().toISOString());
        setError("");
      } catch {
        setError("Live refresh unavailable. Showing the latest loaded data.");
      } finally {
        if (showLoader) setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      refreshDashboard(false);
    }, 15000);

    return () => clearInterval(interval);
  }, [refreshDashboard]);

  const metrics = data?.metrics || {};
  const orders = data?.orders || [];
  const products = data?.productAnalytics || data?.products || [];
  const featuredProducts = data?.products || [];

  const averageOrderValue = Number(metrics.averageOrderValue || 0);
  const repeatRate = Number(metrics.repeatCustomerRate || 0);

  return (
    <DashboardLayout
      admin={admin}
      title="Dashboard"
      activePage="dashboard"
      onRefresh={() => refreshDashboard(true)}
      refreshing={refreshing}
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8295A1]">
            Store overview
          </p>

          <h2 className="mt-2 font-serif text-3xl text-[#293943]">
            Welcome back, {admin?.name?.split(" ")[0] || "Admin"}.
          </h2>

          <p className="mt-2 text-xs text-[#8295A1]">
            Here's what's happening with your store.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-[10px] text-[#71838F]">
            <CalendarDays size={14} />
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>

          <p className="text-[9px] text-[#8295A1]">
            Updated{" "}
            {new Date(lastUpdated).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-[#E3D8C7] bg-[#FBF5EA] px-4 py-3 text-xs text-[#92764A]">
          {error}
        </div>
      )}

      <section
        id="overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        <MetricCard
          label="Total sales"
          value={formatMoney(metrics.totalSales)}
          detail="Paid orders only"
          icon={CircleDollarSign}
          featured
        />

        <MetricCard
          label="Average order value"
          value={formatMoney(averageOrderValue)}
          detail="Average paid order"
          icon={TrendingUp}
        />

        <MetricCard
          label="Orders"
          value={Number(metrics.totalOrders || 0).toLocaleString()}
          detail={`${metrics.pendingOrders || 0} awaiting payment`}
          icon={ShoppingBag}
        />

        <MetricCard
          label="Customers"
          value={Number(metrics.totalCustomers || 0).toLocaleString()}
          detail={`${metrics.returningCustomers || 0} returning customers`}
          icon={Users}
        />

        <MetricCard
          label="Products"
          value={Number(metrics.totalProducts || 0).toLocaleString()}
          detail="Products in your catalogue"
          icon={Package}
        />
      </section>

      <div className="mt-7 grid grid-cols-1 items-start gap-5 2xl:grid-cols-12">
        <div className="space-y-5 2xl:col-span-7">
          <SalesChart orders={orders} />
          <ProductPerformance products={products} />
          <OrdersTable orders={orders} />
        </div>

        <div className="space-y-5 2xl:col-span-5">
          <CustomerAnalytics orders={orders} />
          <ProductGrid products={featuredProducts} />
          <RecentActivity orders={orders} />

          <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1F5] text-[#6F91AA]">
                <Clock3 size={18} />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8295A1]">
                  Awaiting payment
                </p>

                <p className="mt-1 font-serif text-2xl text-[#293943]">
                  {Number(metrics.pendingOrders || 0)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[10px] leading-5 text-[#8295A1]">
              Includes COD orders that have not yet been marked as paid.
              These are not included in sales revenue.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE7EE] bg-[#E8F0F5] p-5">
            <div className="flex items-center gap-2 text-[#6F91AA]">
              <Activity size={16} />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                Customer retention
              </p>
            </div>

            <p className="mt-3 font-serif text-3xl text-[#293943]">
              {repeatRate.toFixed(1)}%
            </p>

            <p className="mt-1 text-[10px] leading-5 text-[#71838F]">
              Of customers with paid orders have purchased more than once.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}