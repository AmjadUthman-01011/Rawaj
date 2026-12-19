"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../../../api/errors";
import {
  deleteOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../../../api/admin";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import ConfirmActionDialog from "../../../components/admin/ConfirmActionDialog";
import OrdersDirectory from "../../../components/admin/orders/OrdersDirectory";
import OrderInspector from "../../../components/admin/orders/OrderInspector";
import OrdersStatistics from "../../../components/admin/orders/OrdersStatistics";

const PAGE_SIZE = 10;
const EMPTY_PAGINATION = {
  currentPage: 1,
  totalOrders: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
  stats: {
    totalOrders: 0,
    pendingOrders: 0,
    unpaidCodOrders: 0,
  },
};

function getOrderId(order) {
  return String(order.id || order._id || "");
}

export default function AdminOrdersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async (options = {}) => {
    setLoading(true);
    setError("");
    try {
      const requestPage = options.page ?? page;
      const requestStatus = options.status ?? status;
      const requestSearch = options.search ?? search;
      const response = await getAllOrders({
        page: requestPage,
        limit: PAGE_SIZE,
        ...(requestStatus !== "all" ? { status: requestStatus } : {}),
        ...(requestSearch.trim() ? { search: requestSearch.trim() } : {}),
      });
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error(response?.message || "Unable to load orders.");
      }
      setOrders(response.data);
      setPagination(response.pagination || EMPTY_PAGINATION);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load orders."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, search.trim() ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadOrders, search]);

  const loadOrderDetails = useCallback(async (orderId) => {
    setSelectedOrderId(orderId);
    setSelectedOrder(null);
    setLoadingOrder(true);
    setError("");
    try {
      const response = await getOrderById(orderId);
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to load order details.");
      }
      setSelectedOrder(response.data);
      setOrderStatus(response.data.status);
      setPaymentStatus(response.data.paymentStatus);
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load order details."));
      return false;
    } finally {
      setLoadingOrder(false);
    }
  }, []);

  async function handleInspectOrder(orderId) {
    const loaded = await loadOrderDetails(orderId);
    if (loaded) {
      window.setTimeout(() => {
        document
          .getElementById("selected-order-inspector")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    }
  }

  useEffect(() => {
    if (!orders.length || selectedOrderId) return undefined;
    const timer = window.setTimeout(() => {
      void loadOrderDetails(getOrderId(orders[0]));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadOrderDetails, orders, selectedOrderId]);

  async function handleSaveOrder() {
    if (!selectedOrder) return;
    setSavingStatus(true);
    setError("");
    setNotice("");
    try {
      const response = await updateOrderStatus(
        selectedOrder.id,
        orderStatus,
        paymentStatus
      );
      if (!response?.success) {
        throw new Error(response?.message || "Unable to update this order.");
      }
      await Promise.all([
        loadOrders(),
        loadOrderDetails(selectedOrder.id),
      ]);
      setNotice(response.message || "Order status and payment status updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update this order."));
    } finally {
      setSavingStatus(false);
    }
  }

  function requestDeleteOrder() {
    setDeleteError("");
    setConfirmDelete(true);
  }

  async function handleDeleteOrder() {
    if (!selectedOrder) return;
    setDeletingOrder(true);
    setDeleteError("");
    setError("");
    try {
      const response = await deleteOrder(getOrderId(selectedOrder));
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete this order.");
      }

      const nextPage = orders.length === 1 && page > 1 ? page - 1 : page;
      setConfirmDelete(false);
      setSelectedOrder(null);
      setSelectedOrderId("");
      setOrderStatus("");
      setPaymentStatus("");
      setOrders([]);
      setNotice(response.message || "Order deleted.");

      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await loadOrders({ page: nextPage });
      }
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete this order."));
    } finally {
      setDeletingOrder(false);
    }
  }

  function closeDeleteDialog() {
    if (deletingOrder) return;
    setConfirmDelete(false);
    setDeleteError("");
  }

  function changeStatus(nextStatus) {
    setStatus(nextStatus);
    setPage(1);
    setNotice("");
  }

  function changeSearch(nextSearch) {
    setSearch(nextSearch);
    setPage(1);
    setNotice("");
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface lg:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-charcoal-black/50 lg:hidden"
        />
      )}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeKey="orders"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-2 border-b border-light-outline-variant bg-light-surface px-4 sm:gap-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              aria-label="Open admin navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-light-outline-variant text-light-on-surface hover:border-light-primary lg:hidden"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
            </button>
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">Orders</h1>
          </div>
          <span className="shrink-0 font-mono text-mono-sm text-light-on-surface-variant">
            USD · COD &amp; CARD
          </span>
        </header>

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-8 px-6 py-8 lg:px-10">
          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-4 py-3 text-on-olive-tint" role="status">{notice}</p>}

          <OrdersStatistics stats={pagination.stats || EMPTY_PAGINATION.stats} />

          <OrdersDirectory
            orders={orders}
            status={status}
            search={search}
            pagination={pagination}
            loading={loading}
            selectedOrderId={selectedOrderId}
            onStatusChange={changeStatus}
            onSearchChange={changeSearch}
            onPageChange={setPage}
            onInspect={handleInspectOrder}
          />

          {loadingOrder && !selectedOrder ? (
            <p className="border border-light-outline-variant bg-light-surface-container-lowest px-5 py-8 text-center font-body text-body-md text-light-on-surface-variant" role="status">
              Loading order details...
            </p>
          ) : (
            <OrderInspector
              order={selectedOrder}
              status={orderStatus}
              paymentStatus={paymentStatus}
              busy={savingStatus || loadingOrder}
              deleting={deletingOrder}
              onStatusChange={setOrderStatus}
              onPaymentStatusChange={setPaymentStatus}
              onSave={handleSaveOrder}
              onDelete={requestDeleteOrder}
            />
          )}
        </main>
      </div>
      <ConfirmActionDialog
        open={confirmDelete}
        title="Delete order?"
        message={selectedOrder
          ? `Permanently delete order ${selectedOrder.orderNumber}?${selectedOrder.status === "pending" ? " Inventory will be restored." : ""} This action cannot be undone.`
          : ""}
        busy={deletingOrder}
        error={deleteError}
        onConfirm={handleDeleteOrder}
        onClose={closeDeleteDialog}
      />
    </div>
  );
}
