import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [showEdit, setShowEdit] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  const fetchUsers = async () => {
    try {
      const res = await userAPI.getAll();
      setUsers(res.data || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };
  
  useEffect(() => { fetchUsers(); }, []);

  const handleUpdateStatus = async (id, active) => {
    await userAPI.updateStatus(id, active);
    fetchUsers();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Permanently delete this user?")) {
      await userAPI.delete(id);
      fetchUsers();
    }
  };

  const openEdit = (u) => {
    setSelectedUser({ ...u, password: '' });
    setShowEdit(true);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    const payload = { 
      email: selectedUser.email, 
      fullName: selectedUser.fullName 
    };
    if (selectedUser.password) payload.password = selectedUser.password;
    
    await userAPI.update(selectedUser.id, payload);
    setShowEdit(false);
    fetchUsers();
  };

  return (
    <div className="fade-in">
      <div className="data-list">
        <div className="list-header grid-user">
          <div>Profile</div>
          <div>Contact</div>
          <div>Role</div>
          <div>Status</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>
        
        {users.map(u => (
          <div className="list-row grid-user" key={u.id}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="profile-avatar" style={{ width: '32px', height: '32px', fontSize: '13px' }}>
                {u.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{u.username}</div>
                <div className="list-cell-muted" style={{ fontSize: '12px' }}>{u.fullName || 'No Name'}</div>
              </div>
            </div>
            
            <div className="list-cell-muted" style={{ fontSize: '13px' }}>
              {u.email}
            </div>
            
            <div>
              <span className={`ui-badge ${u.role?.toLowerCase()}`} style={{ padding: '4px 14px', borderRadius: '6px' }}>
                {u.role}
              </span>
            </div>
            
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => handleUpdateStatus(u.id, !u.active)}>
                <span className={`status-dot ${u.active ? 'active' : 'inactive'}`}></span>
                <span style={{ fontSize: '12px', fontWeight: 500, color: u.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>{u.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
              <button className="ui-btn-icon" onClick={() => openEdit(u)}><HiOutlinePencilSquare /></button>
              <button className="ui-btn-icon" onClick={() => handleDelete(u.id)}><HiOutlineTrash /></button>
            </div>
          </div>
        ))}
      </div>

      {showEdit && selectedUser && (
        <div className="dialog-overlay">
          <div className="dialog-content">
            <div className="dialog-header">
              <div className="dialog-title">Edit User Profile</div>
            </div>
            <div className="dialog-body">
              <form id="uF" onSubmit={submitEdit}>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">Username (Read Only)</label>
                  <input type="text" className="ui-input" disabled value={selectedUser.username} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">Full Name</label>
                  <input type="text" className="ui-input" value={selectedUser.fullName || ''} onChange={e => setSelectedUser({...selectedUser, fullName: e.target.value})} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">Email</label>
                  <input type="email" className="ui-input" required value={selectedUser.email || ''} onChange={e => setSelectedUser({...selectedUser, email: e.target.value})} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">New Password (leave blank to keep current)</label>
                  <input type="password" className="ui-input" minLength={6} value={selectedUser.password} onChange={e => setSelectedUser({...selectedUser, password: e.target.value})} />
                </div>
              </form>
            </div>
            <div className="dialog-footer">
              <button type="button" className="ui-btn ui-btn-secondary" onClick={() => setShowEdit(false)}>Cancel</button>
              <button form="uF" className="ui-btn ui-btn-primary">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
