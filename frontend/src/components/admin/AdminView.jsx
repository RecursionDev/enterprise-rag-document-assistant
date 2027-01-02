import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react'
import ConfirmModal from '../common/ConfirmModal.jsx'
import {
  createAdminUser,
  deleteAdminUser,
  getAdminOverview,
  listAdminUsers,
  updateUserRole,
  updateUserStatus,
} from '../../services/adminService.js'
import { formatDate, formatRelativeTime, isValidEmail } from '../../utils/validators.js'

const ROLE_FILTERS = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'ADMIN', label: 'Admins' },
  { id: 'USER', label: 'Users' },
]

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'SUSPENDED', label: 'Suspended' },
]

export default function AdminView({
  currentUser,
  documents,
  conversations,
  apiMode,
  backendHealth,
  onCheckHealth,
  onGoToDocuments,
  onGoToApiLab,
  onNotify,
}) {
  const [users, setUsers] = useState([])
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [busyUserId, setBusyUserId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Add User Modal state
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newDept, setNewDept] = useState('Engineering')
  const [newRole, setNewRole] = useState('USER')
  const [newPassword, setNewPassword] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)

  const loadAdminData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [userList, ov] = await Promise.all([
        listAdminUsers({ mode: apiMode }),
        getAdminOverview({ mode: apiMode }),
      ])
      setUsers(userList)
      setOverview(ov)
    } catch (err) {
      setError(err?.message || 'Unable to load admin console data.')
    } finally {
      setLoading(false)
    }
  }, [apiMode])

  useEffect(() => {
    let cancelled = false
    Promise.resolve()
      .then(() => {
        if (cancelled) return null
        setLoading(true)
        setError('')
        return Promise.all([
          listAdminUsers({ mode: apiMode }),
          getAdminOverview({ mode: apiMode }),
        ])
      })
      .then((res) => {
        if (!res || cancelled) return
        setUsers(res[0])
        setOverview(res[1])
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Unable to load admin console data.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [apiMode])

  const computedStats = useMemo(() => {
    const totalUsers = overview?.totalUsers ?? users.length
    const activeUsers =
      overview?.activeUsers ?? users.filter((u) => u.status === 'ACTIVE').length
    const adminCount = overview?.adminCount ?? users.filter((u) => u.role === 'ADMIN').length
    const totalDocs = overview?.totalDocuments ?? documents.length
    const indexedDocs =
      overview?.indexedDocuments ?? documents.filter((d) => d.status === 'INDEXED').length
    const totalChunks =
      overview?.totalChunks ??
      documents.reduce((acc, d) => acc + (Number(d.chunkCount) || 0), 0)
    const totalConversations = overview?.totalConversations ?? conversations.length

    return {
      totalUsers,
      activeUsers,
      adminCount,
      suspendedUsers: Math.max(0, totalUsers - activeUsers),
      totalDocs,
      indexedDocs,
      totalChunks,
      totalConversations,
    }
  }, [overview, users, documents, conversations])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false
      if (!q) return true
      return (
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q)
      )
    })
  }, [users, searchQuery, roleFilter, statusFilter])

  const handleToggleRole = async (target) => {
    if (String(target.id) === String(currentUser?.id)) {
      onNotify?.('You cannot change your own admin role while signed in.', 'info')
      return
    }
    const nextRole = target.role === 'ADMIN' ? 'USER' : 'ADMIN'
    setBusyUserId(target.id)
    try {
      const updated = await updateUserRole(target.id, nextRole, { mode: apiMode })
      setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)))
      onNotify?.(`${target.fullName} is now ${nextRole}.`, 'success')
    } catch (err) {
      onNotify?.(err?.message || 'Failed to update role.', 'danger')
    } finally {
      setBusyUserId(null)
    }
  }

  const handleToggleStatus = async (target) => {
    if (String(target.id) === String(currentUser?.id)) {
      onNotify?.('You cannot suspend your own active session.', 'info')
      return
    }
    const nextStatus = target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    setBusyUserId(target.id)
    try {
      const updated = await updateUserStatus(target.id, nextStatus, { mode: apiMode })
      setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)))
      onNotify?.(
        nextStatus === 'SUSPENDED'
          ? `Suspended access for ${target.email}.`
          : `Reactivated ${target.email}.`,
        'success',
      )
    } catch (err) {
      onNotify?.(err?.message || 'Failed to update account status.', 'danger')
    } finally {
      setBusyUserId(null)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteAdminUser(pendingDelete.id, { mode: apiMode })
      setUsers((prev) => prev.filter((u) => u.id !== pendingDelete.id))
      onNotify?.(`Removed user ${pendingDelete.email}.`, 'success')
      setPendingDelete(null)
    } catch (err) {
      onNotify?.(err?.message || 'Failed to delete user.', 'danger')
    } finally {
      setDeleting(false)
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setCreateError('')
    if (!newName.trim() || newName.trim().length < 2) {
      setCreateError('Full name must be at least 2 characters.')
      return
    }
    if (!isValidEmail(newEmail)) {
      setCreateError('Enter a valid email address.')
      return
    }
    if (!newPassword || newPassword.length < 8) {
      setCreateError('Temporary password must be at least 8 characters.')
      return
    }

    setCreating(true)
    try {
      const created = await createAdminUser(
        {
          fullName: newName.trim(),
          email: newEmail.trim(),
          department: newDept.trim() || 'General',
          role: newRole,
          password: newPassword,
        },
        { mode: apiMode },
      )
      setUsers((prev) => [created, ...prev])
      setCreateOpen(false)
      setNewName('')
      setNewEmail('')
      setNewPassword('')
      setNewRole('USER')
      onNotify?.(`Provisioned user ${created.email}.`, 'success')
    } catch (err) {
      setCreateError(err?.message || 'Unable to create user.')
    } finally {
      setCreating(false)
    }
  }

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="page-container">
        <div className="surface-card empty-state">
          <div className="empty-state-icon">
            <ShieldAlert size={22} />
          </div>
          <h3>Administrator access required</h3>
          <p>
            Your account ({currentUser?.email}) has the <strong>USER</strong> role. Sign in with
            an Admin account to manage workspace users and system governance.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* KPI Summary Strip */}
      <div className="stats-strip">
        <div className="stat-tile">
          <div className="stat-label">Workspace Users</div>
          <div className="stat-value">{computedStats.totalUsers}</div>
          <div className="stat-sub">
            {computedStats.activeUsers} active · {computedStats.suspendedUsers} suspended
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Admin Accounts</div>
          <div className="stat-value">{computedStats.adminCount}</div>
          <div className="stat-sub">Role-based access control</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Knowledge Corpus</div>
          <div className="stat-value">
            {computedStats.indexedDocs}/{computedStats.totalDocs}
          </div>
          <div className="stat-sub">{computedStats.totalChunks} indexed pgvector chunks</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">RAG Conversations</div>
          <div className="stat-value">{computedStats.totalConversations}</div>
          <div className="stat-sub">
            {apiMode === 'mock' ? 'Mock Preview Mode' : 'Live Spring Boot API'}
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <div style={{ flex: 1 }}>
            <strong>Admin API Error:</strong> {error}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadAdminData}>
            Retry
          </button>
        </div>
      )}

      {/* System & Infrastructure Row */}
      <div className="admin-panels-row">
        <div className="surface-card admin-info-card">
          <div className="admin-card-head">
            <div className="admin-card-title">
              <Activity size={16} />
              <span>Authentication &amp; API Status</span>
            </div>
            <span
              className={`badge ${
                apiMode === 'mock'
                  ? 'badge-accent'
                  : backendHealth?.status === 'up'
                    ? 'badge-success'
                    : 'badge-warning'
              }`}
            >
              {apiMode === 'mock'
                ? 'Mock Session Active'
                : backendHealth?.status === 'up'
                  ? `Live API Up (${backendHealth.latencyMs || 0}ms)`
                  : 'Check Backend'}
            </span>
          </div>
          <p className="admin-card-desc">
            Active administrator: <strong>{currentUser.fullName}</strong> ({currentUser.email}). All
            admin mutations attach a Bearer token when connected to Spring Boot.
          </p>
          <div className="admin-card-actions">
            {apiMode === 'live' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onCheckHealth}
              >
                <RefreshCw size={13} />
                <span>Ping /actuator/health</span>
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onGoToApiLab}>
              Open Backend API Lab
            </button>
          </div>
        </div>

        <div className="surface-card admin-info-card">
          <div className="admin-card-head">
            <div className="admin-card-title">
              <Database size={16} />
              <span>Knowledge Index Governance</span>
            </div>
            <span className="badge badge-neutral">pgvector · 768d</span>
          </div>
          <p className="admin-card-desc">
            {computedStats.indexedDocs} indexed documents with {computedStats.totalChunks} chunks
            available for grounded RAG citations across teams.
          </p>
          <div className="admin-card-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onGoToDocuments}>
              Manage Documents
            </button>
          </div>
        </div>
      </div>

      {/* User Directory Toolbar */}
      <div className="toolbar" style={{ marginTop: 20 }}>
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={15} aria-hidden="true" />
            <input
              id="admin-users-search"
              type="search"
              className="input"
              placeholder="Search users by name, email, dept…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter users by role">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-tab${roleFilter === f.id ? ' active' : ''}`}
                onClick={() => setRoleFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter users by status">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-tab${statusFilter === f.id ? ' active' : ''}`}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-right">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadAdminData}
            disabled={loading}
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button
            id="admin-add-user-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setCreateError('')
              setCreateOpen(true)
            }}
          >
            <UserPlus size={14} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <div className="surface-card empty-state">
          <div className="empty-state-icon">
            <Users size={22} />
          </div>
          <h3>No matching users</h3>
          <p>Try clearing your search query or role/status filters.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Active</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isSelf = String(u.id) === String(currentUser?.id)
                const isBusy = busyUserId === u.id
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="doc-cell">
                        <div className="user-avatar-sm" aria-hidden="true">
                          {(u.fullName || u.email || 'U')
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0]?.toUpperCase() || '')
                            .join('')}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {u.fullName}{' '}
                            {isSelf && (
                              <span className="badge badge-neutral" style={{ marginLeft: 4 }}>
                                You
                              </span>
                            )}
                          </div>
                          <div className="doc-sub mono">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{u.department || 'General'}</td>
                    <td className="nowrap">
                      <span
                        className={`badge ${u.role === 'ADMIN' ? 'badge-accent' : 'badge-neutral'}`}
                      >
                        {u.role === 'ADMIN' ? <ShieldCheck size={11} /> : <Shield size={11} />}
                        {u.role}
                      </span>
                    </td>
                    <td className="nowrap">
                      <span
                        className={`badge ${u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}
                      >
                        {u.status === 'ACTIVE' ? <CheckCircle2 size={11} /> : <UserX size={11} />}
                        {u.status}
                      </span>
                    </td>
                    <td className="nowrap doc-sub">
                      {u.lastLoginAt ? formatRelativeTime(u.lastLoginAt) || formatDate(u.lastLoginAt) : 'Never'}
                    </td>
                    <td className="nowrap doc-sub">{formatDate(u.createdAt)}</td>
                    <td className="nowrap">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={isSelf || isBusy}
                          title={
                            isSelf
                              ? 'Cannot alter your own role'
                              : u.role === 'ADMIN'
                                ? 'Demote to USER'
                                : 'Promote to ADMIN'
                          }
                          onClick={() => handleToggleRole(u)}
                        >
                          <ShieldCheck size={13} />
                          <span>{u.role === 'ADMIN' ? 'Set User' : 'Make Admin'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={isSelf || isBusy}
                          title={
                            isSelf
                              ? 'Cannot suspend yourself'
                              : u.status === 'ACTIVE'
                                ? 'Suspend user'
                                : 'Activate user'
                          }
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.status === 'ACTIVE' ? <UserX size={13} /> : <UserCheck size={13} />}
                          <span>{u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-icon-sm"
                          disabled={isSelf || isBusy}
                          aria-label={`Delete user ${u.email}`}
                          title={isSelf ? 'Cannot delete current user' : 'Delete user'}
                          onClick={() => setPendingDelete(u)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create User Modal */}
      {createOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setCreateOpen(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 480 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-user-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <h3 id="create-user-title" style={{ marginBottom: 0 }}>
                Provision Workspace User
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon-sm"
                aria-label="Close modal"
                onClick={() => setCreateOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ marginTop: 6, marginBottom: 14 }}>
              Create a new account and assign its role immediately.
            </p>

            {createError && (
              <div className="alert alert-danger" style={{ marginBottom: 14 }}>
                <AlertCircle size={15} />
                <span>{createError}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleCreateUser} noValidate>
              <div className="auth-grid-2">
                <div>
                  <label className="field-label" htmlFor="admin-new-name">
                    Full Name
                  </label>
                  <input
                    id="admin-new-name"
                    type="text"
                    className="input"
                    placeholder="Priya Verma"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-new-dept">
                    Department
                  </label>
                  <input
                    id="admin-new-dept"
                    type="text"
                    className="input"
                    placeholder="Engineering"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-grid-2">
                <div>
                  <label className="field-label" htmlFor="admin-new-email">
                    Work Email
                  </label>
                  <input
                    id="admin-new-email"
                    type="email"
                    className="input"
                    placeholder="priya@company.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="admin-new-role">
                    Role
                  </label>
                  <select
                    id="admin-new-role"
                    className="select"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="admin-new-password">
                  Temporary Password
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  className="input"
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="modal-actions" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={creating}
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Remove user account?"
        message={
          pendingDelete
            ? `Permanently delete ${pendingDelete.fullName} (${pendingDelete.email}) from workspace access?`
            : ''
        }
        confirmLabel="Delete user"
        danger
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
