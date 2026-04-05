import { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { HiOutlineTrash, HiOutlinePlus, HiOutlineCalendar, HiOutlineTag, HiOutlineCurrencyRupee, HiOutlineChatBubbleBottomCenterText } from 'react-icons/hi2';

export default function TransactionsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isRegularUser = user?.role === 'USER';

  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    amount: '', type: 'EXPENSE', category: '', date: new Date().toISOString().split('T')[0], notes: ''
  });

  const fetchTxs = async () => {
    try {
      const res = await transactionAPI.getAll({ page: 0, size: 50, sortBy: 'date', sortDir: 'desc' });
      setData(res.data.content || []);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  useEffect(() => { fetchTxs(); }, []);

  const openForm = () => {
    setFormData({ amount: '', type: 'EXPENSE', category: '', date: new Date().toISOString().split('T')[0], notes: '' });
    setShowModal(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      await transactionAPI.create(formData);
      setShowModal(false);
      fetchTxs();
    } catch (err) {
      alert('Error creating transaction. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this record permanently?')) {
      await transactionAPI.delete(id);
      fetchTxs();
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.3px' }}>All Transactions</h2>
      </div>

      <div className="data-list">
        <div className={`list-header ${isAdmin ? 'grid-tx-actions' : 'grid-tx'}`}>
          <div>Date</div>
          <div>Details</div>
          <div>Type</div>
          <div style={{ textAlign: 'right' }}>Amount</div>
          {isAdmin && <div style={{ textAlign: 'right' }}>Actions</div>}
        </div>

        {data.length === 0 && (
          <div className="empty-row">No transactions found. Start adding some!</div>
        )}

        {data.map(tx => (
          <div className={`list-row ${isAdmin ? 'grid-tx-actions' : 'grid-tx'}`} key={tx.id}>
            <div className="list-cell-muted">{tx.date}</div>
            <div>
              <div className="tx-desc">{tx.notes || 'No description'}</div>
              <div className="tx-category">{tx.category}</div>
            </div>
            <div>
              <span className={`ui-badge ${tx.type?.toLowerCase()}`}>{tx.type}</span>
            </div>
            <div style={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(tx.amount)}
            </div>
            {isAdmin && (
              <div style={{ textAlign: 'right' }}>
                <button className="ui-btn-icon" title="Delete" onClick={() => handleDelete(tx.id)}>
                  <HiOutlineTrash className="icon-trash" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create Transaction Modal */}
      {showModal && (
        <div className="dialog-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="dialog-content">
            <div className="dialog-header">
              <div className="dialog-title">New Transaction</div>
            </div>
            <div className="dialog-body">
              <form id="txForm" onSubmit={submitForm}>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HiOutlineCurrencyRupee style={{ fontSize: '14px' }} /> Amount
                  </label>
                  <input type="number" step="0.01" min="0.01" className="ui-input pro-max-input" style={{ padding: '12px 16px' }} required
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">Type</label>
                  <select className="ui-input ui-select" required
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option value="INCOME">Income</option>
                    <option value="EXPENSE">Expense</option>
                  </select>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HiOutlineTag style={{ fontSize: '14px' }} /> Category
                  </label>
                  <input type="text" className="ui-input pro-max-input" style={{ padding: '12px 16px' }} placeholder="e.g. Food, Salary, Rent" required
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label">Date</label>
                  <div className="pro-max-date-wrapper">
                    <input type="date" className="ui-input pro-max-input" style={{ padding: '12px 16px' }} required
                      value={formData.date}
                      onChange={e => setFormData({...formData, date: e.target.value})} />
                    <HiOutlineCalendar className="date-icon" />
                  </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label className="ui-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HiOutlineChatBubbleBottomCenterText style={{ fontSize: '14px' }} /> Notes (Optional)
                  </label>
                  <input type="text" className="ui-input pro-max-input" style={{ padding: '12px 16px' }} placeholder="Add a brief description"
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})} />
                </div>
              </form>
            </div>
            <div className="dialog-footer">
              <button type="button" className="ui-btn ui-btn-secondary" style={{ padding: '12px 24px' }} onClick={() => setShowModal(false)}>Cancel</button>
              <button form="txForm" type="submit" className="ui-btn ui-btn-primary" style={{ padding: '12px 32px' }}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* FAB for regular users */}
      {isRegularUser && (
        <button className="ui-fab" onClick={openForm} title="Add Transaction">
          <HiOutlinePlus />
        </button>
      )}
    </div>
  );
}
