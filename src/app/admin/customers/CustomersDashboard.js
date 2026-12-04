"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Search,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  ShoppingBag,
  CreditCard,
  CalendarDays,
  UserRound,
} from "lucide-react";
import DashboardLayout from "../DashboardLayout";

function formatMoney(amount, currency = "pkr") {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCustomers(orders) {
  const customers = new Map();

  orders.forEach((order) => {
    const email = order.customer?.email?.trim().toLowerCase();

    if (!email) return;

    if (!customers.has(email)) {
      customers.set(email, {
        id: email,
        name: order.customer?.name || "Unknown Customer",
        email: order.customer?.email || "",
        phone: order.customer?.phone || "",
        orders: [],
        totalSpent: 0,
        paidOrders: 0,
        totalItems: 0,
        lastOrder: order.createdAt,
        currency: order.currency || "usd",
      });
    }

    const customer = customers.get(email);

    customer.orders.push(order);
    customer.totalItems += (order.items || []).reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    );

    if (
      new Date(order.createdAt).getTime() >
      new Date(customer.lastOrder).getTime()
    ) {
      customer.lastOrder = order.createdAt;
    }

    if (order.paymentStatus === "paid") {
      customer.totalSpent += Number(order.total) || 0;
      customer.paidOrders += 1;
    }
  });

  return Array.from(customers.values())
    .map((customer) => ({
      ...customer,
      orders: customer.orders.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      ),
    }))
    .sort(
      (a, b) =>
        new Date(b.lastOrder).getTime() -
        new Date(a.lastOrder).getTime()
    );
}

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#8295A1]">{label}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1F5] text-[#6F91AA]">
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-semibold text-[#293943]">
        {value}
      </h3>

      <p className="mt-1 text-xs text-[#8295A1]">{description}</p>
    </div>
  );
}

function CustomerDetails({ customer, onClose }) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/30">
      <button
        type="button"
        aria-label="Close customer details"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-hidden bg-[#F5F9FC] shadow-2xl">
        <div className="flex min-w-0 items-center justify-between border-b border-[#E3EBF0] bg-white px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8295A1]">
              Customer profile
            </p>

            <h2 className="mt-1 text-xl font-semibold text-[#293943]">
              Customer Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-[#71838F] transition hover:bg-[#EAF1F5]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF1F5] text-[#6F91AA]">
                <UserRound size={25} />
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-[#293943]">
                  {customer.name}
                </h3>

                <p className="break-all text-sm text-[#8295A1]">
                  {customer.email}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-[#E3EBF0] pt-4">
              <div className="flex min-w-0 items-center gap-3 text-sm text-[#71838F]">
                <Mail size={16} className="shrink-0" />
                <span className="break-all">{customer.email}</span>
              </div>

              <div className="flex min-w-0 items-center gap-3 text-sm text-[#71838F]">
                <Phone size={16} className="shrink-0" />
                <span className="break-all">
                  {customer.phone || "No phone number provided"}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-[#71838F]">
                <CalendarDays size={16} className="shrink-0" />
                <span>Last order: {formatDate(customer.lastOrder)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#E3EBF0] bg-white p-4">
              <p className="text-xs text-[#8295A1]">Total orders</p>

              <p className="mt-2 text-2xl font-semibold text-[#293943]">
                {customer.orders.length}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E3EBF0] bg-white p-4">
              <p className="text-xs text-[#8295A1]">Paid spending</p>

              <p className="mt-2 break-words text-xl font-semibold text-[#293943]">
                {formatMoney(customer.totalSpent, customer.currency)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E3EBF0] bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-semibold text-[#293943]">Order History</h3>

              <span className="shrink-0 text-xs text-[#8295A1]">
                {customer.orders.length} orders
              </span>
            </div>

            <div className="space-y-4">
              {customer.orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="border-b border-[#E3EBF0] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-sm font-medium text-[#354752]">
                        {order.orderNumber}
                      </p>

                      <p className="mt-1 text-xs text-[#8295A1]">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-[#354752]">
                      {formatMoney(order.total, order.currency)}
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#EAF1F5] px-2.5 py-1 text-xs text-[#6F91AA]">
                      {order.orderStatus}
                    </span>

                    <span className="rounded-full bg-[#EAF1F5] px-2.5 py-1 text-xs text-[#6F91AA]">
                      {order.paymentStatus}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    {(order.items || []).map((item, index) => (
                      <p
                        key={`${order.orderNumber}-${index}`}
                        className="text-xs text-[#8295A1]"
                      >
                        {item.name} × {item.quantity}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage({ admin }) {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const response = await fetch("/api/admin/orders", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        router.push("/account");
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load customers.");
      }

      setOrders(result.orders || []);
      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong while loading customers.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setSelectedCustomer(null);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const customers = useMemo(() => getCustomers(orders), [orders]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query)
    );
  }, [customers, search]);

  const totalPaidSpending = customers.reduce(
    (sum, customer) => sum + customer.totalSpent,
    0
  );

  const returningCustomers = customers.filter(
    (customer) => customer.orders.length > 1
  ).length;

  return (
    <DashboardLayout
      admin={admin}
      title="Customers"
      activePage="customers"
      onRefresh={() => fetchOrders(true)}
      refreshing={refreshing}
    >
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
            Élan Administration
          </p>

          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#293943]">
            Customers
          </h2>

          <p className="mt-2 text-sm text-[#71838F]">
            View customer profiles and their order history.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Users}
            label="Total Customers"
            value={customers.length}
            description="Unique customer email addresses"
          />

          <StatCard
            icon={ShoppingBag}
            label="Total Orders"
            value={orders.length}
            description="Orders across all customers"
          />

          <StatCard
            icon={UserRound}
            label="Returning Customers"
            value={returningCustomers}
            description="Customers with more than one order"
          />

          <StatCard
            icon={CreditCard}
            label="Paid Spending"
            value={formatMoney(totalPaidSpending)}
            description="Revenue from paid customer orders"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E3EBF0] bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E3EBF0] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#293943]">
                Customer Directory
              </h2>

              <p className="mt-1 text-xs text-[#8295A1]">
                {filteredCustomers.length} customers found
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8295A1]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers..."
                className="w-full rounded-xl border border-[#E3EBF0] bg-[#F5F9FC] py-2.5 pl-10 pr-4 text-sm text-[#354752] outline-none transition placeholder:text-[#8295A1] focus:border-[#6F91AA]"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-[#71838F]">
                <RefreshCw size={17} className="animate-spin" />
                Loading customers...
              </div>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF1F5] text-[#6F91AA]">
                <Users size={25} />
              </div>

              <h3 className="font-semibold text-[#354752]">
                {search ? "No customers found" : "No customers yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-[#8295A1]">
                {search
                  ? "Try searching with another name, email, or phone number."
                  : "Customers will appear here when orders are placed."}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#F5F9FC]">
                    <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#8295A1]">
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Orders</th>
                      <th className="px-5 py-4">Paid Spending</th>
                      <th className="px-5 py-4">Last Order</th>
                      <th className="px-5 py-4 text-right">Details</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E3EBF0]">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="transition hover:bg-[#F7FAFC]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF1F5] text-sm font-semibold text-[#6F91AA]">
                              {customer.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#354752]">
                                {customer.name}
                              </p>

                              <p className="mt-1 max-w-[220px] truncate text-xs text-[#8295A1]">
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#71838F]">
                          {customer.phone || "N/A"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#EAF1F5] px-3 py-1 text-xs font-medium text-[#6F91AA]">
                            {customer.orders.length}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#354752]">
                          {formatMoney(
                            customer.totalSpent,
                            customer.currency
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#71838F]">
                          {formatDate(customer.lastOrder)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(customer)}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#E3EBF0] px-3 py-2 text-xs font-medium text-[#536B7B] transition hover:bg-[#EAF1F5]"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-2 border-t border-[#E3EBF0] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#8295A1]">
                  Showing {filteredCustomers.length} customers
                </p>

                <span className="text-xs text-[#8295A1]">
                  Updated from order records
                </span>
              </div>
            </>
          )}
        </section>
      </div>

      {selectedCustomer && (
        <CustomerDetails
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </DashboardLayout>
  );
}