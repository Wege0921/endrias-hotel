'use client';

import { useState, useEffect } from 'react';
import AdminMenu from '../../components/AdminMenu';
import AdminContent from '../../components/AdminContent';
import AdminPayment from '../../components/AdminPayment';
import AdminAnalytics from '../../components/AdminAnalytics';
import UserManagement from '../../components/UserManagement';
import Login from '../../components/Login';
import { menuData, MenuData } from '../../data/menu-data';
import { contactData, socialLinks, developerInfo, ContactInfo, SocialLink } from '../../data/contact-data';
import { paymentData, BankInfo } from '../../data/payment-data';
import { User } from '../../lib/auth';
import { ApiService } from '../../lib/api-service';

export default function AdminPage() {
  const [menuDataState, setMenuDataState] = useState<MenuData>(menuData);
  const [contactDataState, setContactDataState] = useState(contactData);
  const [socialLinksState, setSocialLinksState] = useState(socialLinks);
  const [developerInfoState, setDeveloperInfoState] = useState(developerInfo);
  const [paymentDataState, setPaymentDataState] = useState<BankInfo[]>(paymentData);
  const [activeTab, setActiveTab] = useState<'menu' | 'content' | 'payment' | 'analytics' | 'users'>('menu');
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication on component mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const result = await response.json();
      
      if (result.success) {
        setCurrentUser(result.user);
        setIsAuthenticated(true);
        loadInitialData();
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    loadInitialData();
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
      setCurrentUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Load data from backend on component mount
  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const data = await ApiService.loadAllData();
      
      if (data.menu) setMenuDataState(data.menu);
      if (data.contact) setContactDataState(data.contact);
      if (data.social) setSocialLinksState(data.social);
      if (data.developer) setDeveloperInfoState(data.developer);
      if (data.payment) setPaymentDataState(data.payment);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMenuDataUpdate = async (newData: MenuData) => {
    setMenuDataState(newData);
    const success = await ApiService.updateMenuData(newData);
    if (!success) {
      console.error('Failed to update menu data on backend');
    }
  };

  const handleContactDataUpdate = async (newData: typeof contactData) => {
    setContactDataState(newData);
    const success = await ApiService.updateContactData(newData);
    if (!success) {
      console.error('Failed to update contact data on backend');
    }
  };

  const handleSocialLinksUpdate = async (newData: typeof socialLinks) => {
    setSocialLinksState(newData);
    const success = await ApiService.updateSocialLinks(newData);
    if (!success) {
      console.error('Failed to update social links on backend');
    }
  };

  const handleDeveloperInfoUpdate = async (newData: typeof developerInfo) => {
    setDeveloperInfoState(newData);
    const success = await ApiService.updateDeveloperInfo(newData);
    if (!success) {
      console.error('Failed to update developer info on backend');
    }
  };

  const handlePaymentDataUpdate = async (newData: BankInfo[]) => {
    setPaymentDataState(newData);
    const success = await ApiService.updatePaymentData(newData);
    if (!success) {
      console.error('Failed to update payment data on backend');
    }
  };

  const handleSaveAll = async () => {
    setSaveStatus('saving');
    setIsLoading(true);
    
    try {
      const success = await ApiService.saveAllData({
        menu: menuDataState,
        contact: contactDataState,
        social: socialLinksState,
        developer: developerInfoState,
        payment: paymentDataState
      });

      if (success) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }
    } catch (error) {
      console.error('Error saving all data:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div className="header-left">
          <h1>Endrias Hotel Admin Dashboard</h1>
          <p>Manage your restaurant menu and content</p>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{currentUser?.username}</span>
            <span className={`user-role ${currentUser?.role}`}>{currentUser?.role}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
        <button onClick={handleSaveAll} className={`btn btn-primary save-btn ${saveStatus}`} disabled={isLoading || saveStatus === 'saving'}>
          {saveStatus === 'saving' ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              Saving...
            </>
          ) : saveStatus === 'success' ? (
            <>
              <i className="fas fa-check"></i>
              Saved!
            </>
          ) : saveStatus === 'error' ? (
            <>
              <i className="fas fa-exclamation-triangle"></i>
              Error!
            </>
          ) : (
            <>
              <i className="fas fa-save"></i>
              Save All Changes
            </>
          )}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          <i className="fas fa-utensils"></i>
          Menu Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => setActiveTab('content')}
        >
          <i className="fas fa-edit"></i>
          Content Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'payment' ? 'active' : ''}`}
          onClick={() => setActiveTab('payment')}
        >
          <i className="fas fa-credit-card"></i>
          Payment Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <i className="fas fa-chart-bar"></i>
          Analytics
        </button>
        {currentUser?.role === 'admin' && (
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <i className="fas fa-users"></i>
            User Management
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'menu' && (
        <AdminMenu onMenuDataUpdate={handleMenuDataUpdate} />
      )}
      
      {activeTab === 'content' && (
        <AdminContent 
          onContactDataUpdate={handleContactDataUpdate}
          onSocialLinksUpdate={handleSocialLinksUpdate}
          onDeveloperInfoUpdate={handleDeveloperInfoUpdate}
        />
      )}
      
      {activeTab === 'payment' && (
        <AdminPayment onPaymentDataUpdate={handlePaymentDataUpdate} />
      )}
      
      {activeTab === 'analytics' && (
        <AdminAnalytics />
      )}

      {activeTab === 'users' && currentUser && (
        <UserManagement currentUser={currentUser} />
      )}

      <div className="admin-footer">
        <p>
          <i className="fas fa-info-circle"></i>
          Changes are saved locally. Click "Save All Changes" to persist data.
        </p>
      </div>
    </div>
  );
}
