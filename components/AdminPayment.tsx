'use client';

import { useState } from 'react';
import { paymentData, BankInfo } from '../data/payment-data';

interface AdminPaymentProps {
  onPaymentDataUpdate: (newData: BankInfo[]) => void;
}

export default function AdminPayment({ onPaymentDataUpdate }: AdminPaymentProps) {
  const [paymentDataState, setPaymentDataState] = useState<BankInfo[]>(paymentData);
  const [editingAccount, setEditingAccount] = useState<{ index: number } | null>(null);
  const [formData, setFormData] = useState<BankInfo>({
    name: '',
    accountName: '',
    accountNumber: '',
    qrCodeUrl: ''
  });

  const handleAccountChange = (field: keyof BankInfo, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleAddAccount = () => {
    if (!formData.name || !formData.accountNumber || !formData.accountName) {
      alert('Please fill in bank name, account number, and account holder');
      return;
    }

    const updatedData = [...paymentDataState, { ...formData }];
    setPaymentDataState(updatedData);
    onPaymentDataUpdate(updatedData);
    
    // Reset form
    setFormData({
      name: '',
      accountName: '',
      accountNumber: '',
      qrCodeUrl: ''
    });
  };

  const handleEditAccount = (index: number) => {
    const account = paymentDataState[index];
    setEditingAccount({ index });
    setFormData(account);
  };

  const handleUpdateAccount = () => {
    if (!editingAccount) return;

    const updatedData = [...paymentDataState];
    updatedData[editingAccount.index] = { ...formData };
    setPaymentDataState(updatedData);
    onPaymentDataUpdate(updatedData);
    
    setEditingAccount(null);
    setFormData({
      name: '',
      accountName: '',
      accountNumber: '',
      qrCodeUrl: ''
    });
  };

  const handleDeleteAccount = (index: number) => {
    if (confirm('Are you sure you want to delete this bank account?')) {
      const updatedData = paymentDataState.filter((_, i) => i !== index);
      setPaymentDataState(updatedData);
      onPaymentDataUpdate(updatedData);
    }
  };

  const handleCancelEdit = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      accountName: '',
      accountNumber: '',
      qrCodeUrl: ''
    });
  };

  return (
    <div className="admin-payment">
      {/* Bank Account Management */}
      <div className="payment-section">
        <h2>Bank Account Management</h2>
        
        {/* Add/Edit Form */}
        <div className="account-form">
          <h3>
            {editingAccount ? 'Edit Bank Account' : 'Add New Bank Account'}
          </h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Bank Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleAccountChange('name', e.target.value)}
                placeholder="e.g., Commercial Bank of Ethiopia"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Account Number *</label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => handleAccountChange('accountNumber', e.target.value)}
                placeholder="e.g., 1000123456789"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Account Holder Name *</label>
              <input
                type="text"
                value={formData.accountName}
                onChange={(e) => handleAccountChange('accountName', e.target.value)}
                placeholder="e.g., Endrias Hotel"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>QR Code URL</label>
              <input
                type="url"
                value={formData.qrCodeUrl}
                onChange={(e) => handleAccountChange('qrCodeUrl', e.target.value)}
                placeholder="https://example.com/qr-code.png"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-actions">
            {editingAccount ? (
              <>
                <button onClick={handleUpdateAccount} className="btn btn-primary">
                  <i className="fas fa-save"></i>
                  Update Account
                </button>
                <button onClick={handleCancelEdit} className="btn btn-secondary">
                  <i className="fas fa-times"></i>
                  Cancel
                </button>
              </>
            ) : (
              <button onClick={handleAddAccount} className="btn btn-primary">
                <i className="fas fa-plus"></i>
                Add Bank Account
              </button>
            )}
          </div>
        </div>

        {/* Current Accounts List */}
        <div className="accounts-list">
          <h3>Current Bank Accounts</h3>
          <div className="accounts-grid">
            {paymentDataState.map((account: BankInfo, index: number) => (
              <div key={index} className="account-card">
                <div className="account-header">
                  <h4>{account.name}</h4>
                  <span className="account-status">Active</span>
                </div>
                
                <div className="account-details">
                  <div className="detail-item">
                    <strong>Account Number:</strong>
                    <span>{account.accountNumber}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Account Holder:</strong>
                    <span>{account.accountName}</span>
                  </div>
                  {account.qrCodeUrl && (
                    <div className="detail-item">
                      <strong>QR Code:</strong>
                      <span className="qr-status">
                        <i className="fas fa-qrcode"></i>
                        Available
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="account-actions">
                  <button 
                    onClick={() => handleEditAccount(index)}
                    className="btn btn-edit"
                  >
                    <i className="fas fa-edit"></i>
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteAccount(index)}
                    className="btn btn-delete"
                  >
                    <i className="fas fa-trash"></i>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Instructions */}
      <div className="payment-section">
        <h2>Payment Instructions</h2>
        <div className="instructions-preview">
          <h3>Current Payment Instructions</h3>
          <div className="instruction-item">
            <i className="fas fa-credit-card"></i>
            <span>Choose your preferred bank account</span>
          </div>
          <div className="instruction-item">
            <i className="fas fa-copy"></i>
            <span>Copy the account number using the copy button</span>
          </div>
          <div className="instruction-item">
            <i className="fas fa-qrcode"></i>
            <span>Scan QR code for mobile payment</span>
          </div>
          <div className="instruction-item">
            <i className="fas fa-mobile-alt"></i>
            <span>Use mobile banking apps for quick transfer</span>
          </div>
        </div>
      </div>
    </div>
  );
}
