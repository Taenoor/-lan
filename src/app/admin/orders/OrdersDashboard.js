"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  Eye,
  X,
  Package,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  CreditCard,
  Banknote,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardLayout from "../DashboardLayout";

const statusOptions = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function formatMoney(amount, currency = "pkr") {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(Number(amount || 0));
}

function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-[#F7F0DF] text-[#A17D36]",
    confirmed: "bg-[#EAF0E4] text-[#607448]",
    processing: "bg-[#EEF0F5] text-[#68758E]",
    shipped: "bg-[#EEF0F5] text-[#68758E]",
    delivered: "bg-[#EAF0E4] text-[#607448]",
    cancelled: "bg-[#F7E9E7] text-[#A35F56]",
    paid: "bg-[#EAF0E4] text-[#607448]",
    failed: "bg-[#F7E9E7] text-[#A35F56]",
    refunded: "bg-[#F0EBF5] text-[#806B9B]",
  };

  const normalized = String(status || "unknown").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
        styles[normalized] || "bg-[#EAF1F5] text-[#71838F]"
      }`}
    >
      {normalized}
    </span>
  );
}

function OrderDetails({
  order,
  onClose,
  onStatusUpdate,
  updating,
  onMarkPaid,
  markingPaid,
}) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/30">
      <div className="h-full w-full max-w-xl overflow-y-auto bg-[#F5F9FC] shadow-2xl">
        <div className="sticky top-0 z-10 flex min-w-0 items-center justify-between border-b border-[#E3EBF0] bg-[#F5F9FC] px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
              Order details
            </p>

            <h2 className="mt-1 min-w-0 max-w-full break-all font-serif text-xl text-[#293943]">
              {order.orderNumber}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#71838F] transition hover:bg-[#EAF1F5]"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E3EBF0] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8295A1]">
                Order total
              </p>

              <p className="mt-2 font-serif text-2xl text-[#293943]">
                {formatMoney(order.total, order.currency)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E3EBF0] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8295A1]">
                Order date
              </p>

              <p className="mt-2 text-sm font-medium text-[#293943]">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-[#E3EBF0] bg-white p-5">
            <h3 className="font-serif text-xl text-[#293943]">
              Customer information
            </h3>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs text-[#8295A1]">Name</p>
                <p className="mt-1 text-[#354752]">
                  {order.customer?.name || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#8295A1]">Email</p>
                <p className="mt-1 break-all text-[#354752]">
                  {order.customer?.email || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#8295A1]">Phone</p>
                <p className="mt-1 text-[#354752]">
                  {order.customer?.phone || "N/A"}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#E3EBF0] bg-white p-5">
            <h3 className="font-serif text-xl text-[#293943]">
              Shipping address
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#71838F]">
              {order.shippingAddress?.address || "N/A"}
              <br />
              {order.shippingAddress?.city || ""}
              {order.shippingAddress?.postalCode
                ? `, ${order.shippingAddress.postalCode}`
                : ""}
              <br />
              {order.shippingAddress?.country || ""}
            </p>
          </section>

          <section className="rounded-xl border border-[#E3EBF0] bg-white p-5">
            <h3 className="font-serif text-xl text-[#293943]">
              Ordered products
            </h3>

            <div className="mt-4 space-y-4">
              {(order.items || []).map((item, index) => (
                <div
                  key={`${item.productId || item.name}-${index}`}
                  className="flex items-center justify-between gap-3 border-b border-[#EAF1F5] pb-4 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#354752]">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-[#8295A1]">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-medium text-[#293943]">
                    {formatMoney(item.subtotal, order.currency)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E3EBF0] bg-white p-5">
            <h3 className="font-serif text-xl text-[#293943]">
              Payment information
            </h3>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-[#71838F]">
                {order.paymentMethod === "cod" ? (
                  <Banknote size={17} />
                ) : (
                  <CreditCard size={17} />
                )}

                {order.paymentMethod === "cod"
                  ? "Cash on delivery"
                  : "Online payment"}
              </div>

              <StatusBadge status={order.paymentStatus} />
            </div>

            {order.paymentMethod === "cod" &&
              order.orderStatus === "delivered" &&
              order.paymentStatus === "pending" && (
                <button
                  type="button"
                  onClick={() => onMarkPaid(order.orderNumber)}
                  disabled={markingPaid}
                  className="mt-4 w-full rounded-lg bg-[#6F91AA] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5D7F98] disabled:opacity-50"
                >
                  {markingPaid ? "Updating payment..." : "Mark as Paid"}
                </button>
              )}
          </section>

          <section className="rounded-xl border border-[#E3EBF0] bg-white p-5">
            <h3 className="font-serif text-xl text-[#293943]">
              Update order status
            </h3>

            <div className="mt-4">
              <select
                value={order.orderStatus}
                onChange={(event) =>
                  onStatusUpdate(order.orderNumber, event.target.value)
                }
                disabled={updating}
                className="w-full rounded-lg border border-[#E3EBF0] bg-[#F5F9FC] px-4 py-3 text-sm text-[#354752] outline-none focus:border-[#6F91AA] disabled:opacity-50"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>

              {updating && (
                <p className="mt-2 text-xs text-[#8295A1]">
                  Updating order...
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function OrdersDashboard({ admin }) {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [markingPaid, setMarkingPaid] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchOrders = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        router.push("/account");
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load orders.");
      }

      setOrders(result.orders || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        order.orderNumber?.toLowerCase().includes(query) ||
        order.customer?.name?.toLowerCase().includes(query) ||
        order.customer?.email?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter(
        (order) => order.orderStatus === "pending"
      ).length,
      processing: orders.filter(
        (order) =>
          order.orderStatus === "processing" ||
          order.orderStatus === "confirmed"
      ).length,
      delivered: orders.filter(
        (order) => order.orderStatus === "delivered"
      ).length,
    };
  }, [orders]);

  async function updateOrderStatus(orderNumber, orderStatus) {
    setUpdating(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/orders/status", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderNumber, orderStatus }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update order.");
      }

      setOrders((current) =>
        current.map((order) =>
          order.orderNumber === orderNumber
            ? { ...order, orderStatus: result.order.orderStatus }
            : order
        )
      );

      setSelectedOrder((current) =>
        current?.orderNumber === orderNumber
          ? { ...current, orderStatus: result.order.orderStatus }
          : current
      );

      setNotice("Order status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update order.");
    } finally {
      setUpdating(false);
    }
  }

  async function markCodPaid(orderNumber) {
    const confirmed = window.confirm(
      "Confirm that cash has been collected for this delivered order?"
    );

    if (!confirmed) return;

    setMarkingPaid(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/orders/payment", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderNumber }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update payment.");
      }

      setOrders((current) =>
        current.map((order) =>
          order.orderNumber === orderNumber
            ? {
                ...order,
                paymentStatus: result.order.paymentStatus,
              }
            : order
        )
      );

      setSelectedOrder((current) =>
        current?.orderNumber === orderNumber
          ? {
              ...current,
              paymentStatus: result.order.paymentStatus,
            }
          : current
      );

      setNotice("COD payment successfully marked as paid.");
    } catch (err) {
      setError(err.message || "Unable to update payment.");
    } finally {
      setMarkingPaid(false);
    }
  }

  const openOrder = (order) => {
    setSelectedOrder(order);
    setNotice("");
    setError("");
  };

  return (
    <DashboardLayout
      admin={admin}
      title="Orders"
      activePage="orders"
      onRefresh={() => fetchOrders(true)}
      refreshing={refreshing}
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
            Order management
          </p>

          <h2 className="mt-1.5 font-serif text-3xl text-[#293943]">
            Orders
          </h2>

          <p className="mt-2 text-sm text-[#8295A1]">
            Manage customer orders and fulfillment.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-[#E8C9C5] bg-[#FDF1EF] px-4 py-3 text-sm text-[#A35F56]">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-5 rounded-lg border border-[#DCE5D3] bg-[#F0F4EB] px-4 py-3 text-sm text-[#607448]">
          {notice}
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Total orders",
            value: stats.total,
            icon: ShoppingBag,
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: Clock3,
          },
          {
            label: "In progress",
            value: stats.processing,
            icon: Package,
          },
          {
            label: "Delivered",
            value: stats.delivered,
            icon: CheckCircle2,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-[#E3EBF0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8295A1]">
                  {item.label}
                </p>

                <Icon size={16} className="text-[#6F91AA]" />
              </div>

              <p className="mt-2 font-serif text-3xl text-[#293943]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E3EBF0] bg-white shadow-sm">
        <div className="border-b border-[#E3EBF0] p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-serif text-2xl text-[#293943]">
                All orders
              </h2>

              <p className="mt-1.5 text-xs text-[#8295A1]">
                {filteredOrders.length} orders found
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 sm:w-52">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8295A1]"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search orders..."
                  className="w-full rounded-lg border border-[#E3EBF0] bg-[#F5F9FC] py-2.5 pl-9 pr-3 text-xs text-[#354752] outline-none transition focus:border-[#6F91AA]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-[#E3EBF0] bg-[#F5F9FC] px-3 py-2.5 text-xs text-[#354752] outline-none focus:border-[#6F91AA]"
              >
                <option value="all">All order statuses</option>

                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(event) => setPaymentFilter(event.target.value)}
                className="rounded-lg border border-[#E3EBF0] bg-[#F5F9FC] px-3 py-2.5 text-xs text-[#354752] outline-none focus:border-[#6F91AA]"
              >
                <option value="all">All payment statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw
              size={20}
              className="animate-spin text-[#6F91AA]"
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Filter size={25} className="text-[#A9BAC6]" />

            <h3 className="mt-3 font-serif text-xl text-[#293943]">
              No orders found
            </h3>

            <p className="mt-1.5 text-xs text-[#8295A1]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#F5F9FC]">
                  <tr className="text-[10px] font-semibold uppercase tracking-wider text-[#8295A1]">
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EAF1F5]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.orderNumber}
                      className="transition hover:bg-[#F8FAFC]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-[#293943]">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-[10px] text-[#8295A1]">
                          {order.items?.length || 0} products
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs font-medium text-[#354752]">
                          {order.customer?.name || "N/A"}
                        </p>

                        <p className="mt-1 text-[10px] text-[#8295A1]">
                          {order.customer?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#71838F]">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-xs font-semibold text-[#293943]">
                        {formatMoney(order.total, order.currency)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs capitalize text-[#71838F]">
                          {order.paymentMethod === "cod" ? "COD" : "Stripe"}
                        </p>

                        <div className="mt-1.5">
                          <StatusBadge status={order.paymentStatus} />
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.orderStatus} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E3EBF0] px-3.5 py-2 text-xs font-medium text-[#6F91AA] transition hover:bg-[#EAF1F5]"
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

            <div className="divide-y divide-[#EAF1F5] md:hidden">
              {filteredOrders.map((order) => (
                <button
                  key={order.orderNumber}
                  type="button"
                  onClick={() => openOrder(order)}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left transition hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#293943]">
                      {order.orderNumber}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#71838F]">
                      {order.customer?.name || "N/A"}
                    </p>

                    <p className="mt-2 text-[10px] text-[#8295A1]">
                      {formatDate(order.createdAt)} ·{" "}
                      {formatMoney(order.total, order.currency)}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={order.orderStatus} />
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <Eye size={17} className="shrink-0 text-[#6F91AA]" />
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="mt-5 flex items-center justify-between text-[10px] text-[#8295A1]">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 transition hover:text-[#6F91AA]"
        >
          <ChevronLeft size={14} />
          Dashboard
        </Link>

        <span>Élan · Order management</span>
      </div>

      <OrderDetails
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusUpdate={updateOrderStatus}
        updating={updating}
        onMarkPaid={markCodPaid}
        markingPaid={markingPaid}
      />
    </DashboardLayout>
  );
}