import { useCallback, useEffect, useMemo, useState } from 'react'
import './Admin.css'

const API_URL = 'http://localhost:5000/api/orders'
const STATUSES = ['Placed', 'Preparing', 'Delivered', 'Cancelled']

function formatDate(value) {
  if (!value) return 'Date unavailable'

  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0)
}

function Admin() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load orders.')
      }

      if (!Array.isArray(data)) {
        throw new Error('The server returned an unexpected orders response.')
      }

      setOrders(data)
    } catch (err) {
      console.error('Error fetching orders:', err)
      setError(err.message || 'Could not connect to the HomeFeast backend.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const stats = useMemo(() => {
    const revenue = orders
      .filter((order) => order.status !== 'Cancelled')
      .reduce((sum, order) => sum + (Number(order.total) || 0), 0)

    return {
      total: orders.length,
      placed: orders.filter((order) => order.status === 'Placed').length,
      preparing: orders.filter((order) => order.status === 'Preparing').length,
      revenue,
    }
  }, [orders])

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter

      const searchableText = [
        order.orderNumber,
        order.customer?.name,
        order.customer?.phone,
        order.customer?.address,
        ...(order.items || []).map((item) => item.name),
      ].join(' ').toLowerCase()

      return matchesStatus && searchableText.includes(query)
    })
  }, [orders, search, statusFilter])

  async function updateOrderStatus(orderId, status) {
    setUpdatingOrderId(orderId)
    setStatusMessage('')
    setError('')

    try {
      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update order status.')
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      )
      setStatusMessage(`Order ${data.order.orderNumber} updated to ${status}.`)
    } catch (err) {
      console.error('Error updating order:', err)
      setError(err.message || 'Could not update the order status.')
    } finally {
      setUpdatingOrderId('')
    }
  }

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <span className="admin-brand-icon">H</span>
          <span>home<span>feast</span></span>
          <small>ADMIN</small>
        </a>

        <div className="admin-topbar-actions">
          <span className="admin-live-indicator"><i /> Database connected through API</span>
          <a className="admin-home-link" href="/">View storefront ↗</a>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-welcome">
          <div>
            <p className="admin-eyebrow">HOMEFEAST CONTROL CENTRE</p>
            <h1>Orders overview</h1>
            <p className="admin-subtitle">
              Keep track of customer orders and manage their progress.
            </p>
          </div>
          <button className="admin-refresh-button" type="button" onClick={fetchOrders} disabled={loading}>
            <span className={loading ? 'admin-refresh-icon spinning' : 'admin-refresh-icon'}>↻</span>
            {loading ? 'Refreshing...' : 'Refresh orders'}
          </button>
        </section>

        {error && <div className="admin-alert admin-alert-error" role="alert">{error}</div>}
        {statusMessage && <div className="admin-alert admin-alert-success" role="status">{statusMessage}</div>}

        <section className="admin-stats" aria-label="Order statistics">
          <article className="admin-stat-card">
            <span className="admin-stat-label">Total orders</span>
            <strong>{stats.total}</strong>
            <span className="admin-stat-foot">All recorded orders</span>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-label">Awaiting preparation</span>
            <strong>{stats.placed}</strong>
            <span className="admin-stat-foot">Currently placed</span>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-label">Being prepared</span>
            <strong>{stats.preparing}</strong>
            <span className="admin-stat-foot">In the kitchen</span>
          </article>
          <article className="admin-stat-card admin-stat-revenue">
            <span className="admin-stat-label">Order value</span>
            <strong>{formatCurrency(stats.revenue)}</strong>
            <span className="admin-stat-foot">Excludes cancelled orders</span>
          </article>
        </section>

        <section className="admin-orders-panel">
          <div className="admin-orders-heading">
            <div>
              <p className="admin-eyebrow">CUSTOMER ACTIVITY</p>
              <h2>All orders <span>{orders.length}</span></h2>
            </div>
            <div className="admin-filters">
              <label className="admin-search">
                <span>⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search orders or customers"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter orders by status"
              >
                <option value="All">All statuses</option>
                {STATUSES.map((status) => (
                  <option value={status} key={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty-state">
              <span className="admin-loader" />
              <h3>Loading orders...</h3>
              <p>Fetching orders from the HomeFeast database.</p>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="admin-empty-state">
              <span>📋</span>
              <h3>{orders.length === 0 ? 'No orders yet' : 'No matching orders'}</h3>
              <p>
                {orders.length === 0
                  ? 'New customer orders will appear here.'
                  : 'Try changing your search or status filter.'}
              </p>
            </div>
          ) : (
            <div className="admin-order-list">
              {visibleOrders.map((order) => (
                <article className="admin-order-card" key={order._id}>
                  <div className="admin-order-main">
                    <div className="admin-order-title-row">
                      <div>
                        <span className="admin-order-number">{order.orderNumber}</span>
                        <span className={`admin-status-pill status-${(order.status || '').toLowerCase()}`}>
                          {order.status}
                        </span>
                      </div>
                      <strong className="admin-order-total">{formatCurrency(order.total)}</strong>
                    </div>

                    <div className="admin-order-meta">
                      <span>👤 {order.customer?.name || 'Unknown customer'}</span>
                      <span>☎ {order.customer?.phone || 'No phone provided'}</span>
                      <span>◷ {formatDate(order.createdAt)}</span>
                    </div>

                    <div className="admin-order-items">
                      {(order.items || []).map((item, index) => (
                        <div className="admin-order-item" key={`${order._id}-${index}`}>
                          <span>{item.quantity} × {item.name}</span>
                          <span>{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="admin-order-footer">
                      <div className="admin-delivery-info">
                        <span><strong>Plan:</strong> {order.selectedPlan}</span>
                        <span><strong>Address:</strong> {order.customer?.address || 'Not provided'}</span>
                        {order.customer?.instructions && (
                          <span><strong>Instructions:</strong> {order.customer.instructions}</span>
                        )}
                      </div>

                      <label className="admin-status-control">
                        <span>Update status</span>
                        <select
                          value={order.status}
                          onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                          disabled={updatingOrderId === order._id}
                          aria-label={`Update status for ${order.orderNumber}`}
                        >
                          {STATUSES.map((status) => (
                            <option value={status} key={status}>{status}</option>
                          ))}
                        </select>
                        {updatingOrderId === order._id && <small>Saving...</small>}
                      </label>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="admin-demo-note">
          HomeFeast admin demo · Orders and status changes are stored through your backend API.
        </p>
      </main>
    </div>
  )
}

export default Admin
