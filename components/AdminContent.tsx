'use client';

import { useState } from 'react';
import { contactData, socialLinks, developerInfo, ContactInfo, SocialLink } from '../data/contact-data';

interface AdminContentProps {
  onContactDataUpdate: (newData: ContactInfo) => void;
  onSocialLinksUpdate: (newData: SocialLink[]) => void;
  onDeveloperInfoUpdate: (newData: typeof developerInfo) => void;
}

export default function AdminContent({ 
  onContactDataUpdate, 
  onSocialLinksUpdate,
  onDeveloperInfoUpdate 
}: AdminContentProps) {
  const [contactFormData, setContactFormData] = useState<ContactInfo>(contactData);
  const [socialFormData, setSocialFormData] = useState<SocialLink[]>(socialLinks);
  const [developerFormData, setDeveloperFormData] = useState(developerInfo);

  const handleContactChange = (field: keyof ContactInfo, value: string) => {
    const updatedData = { ...contactFormData, [field]: value };
    setContactFormData(updatedData);
  };

  const handleSocialChange = (index: number, field: keyof SocialLink, value: string) => {
    const updatedData = [...socialFormData];
    updatedData[index] = { ...updatedData[index], [field]: value };
    setSocialFormData(updatedData);
  };

  const handleDeveloperChange = (field: keyof typeof developerInfo, value: string) => {
    const updatedData = { ...developerFormData, [field]: value };
    setDeveloperFormData(updatedData);
  };

  const handleAddSocial = () => {
    const newSocial: SocialLink = {
      platform: '',
      url: '',
      icon: 'fab fa-link'
    };
    const updatedData = [...socialFormData, newSocial];
    setSocialFormData(updatedData);
  };

  const handleRemoveSocial = (index: number) => {
    if (confirm('Remove this social media link?')) {
      const updatedData = socialFormData.filter((_, i) => i !== index);
      setSocialFormData(updatedData);
    }
  };

  const handleSaveContact = () => {
    onContactDataUpdate(contactFormData);
    alert('Contact information updated successfully!');
  };

  const handleSaveSocial = () => {
    onSocialLinksUpdate(socialFormData);
    alert('Social media links updated successfully!');
  };

  const handleSaveDeveloper = () => {
    onDeveloperInfoUpdate(developerFormData);
    alert('Developer information updated successfully!');
  };

  return (
    <div className="admin-content">
      {/* Hotel Information */}
      <div className="content-section">
        <h2>Hotel Information</h2>
        <div className="content-grid">
          <div className="form-group">
            <label>Hotel Name</label>
            <input
              type="text"
              value="Endrias Hotel"
              disabled
              className="form-input disabled"
            />
          </div>
          
          <div className="form-group">
            <label>Address</label>
            <textarea
              value={contactFormData.address}
              onChange={(e) => handleContactChange('address', e.target.value)}
              placeholder="Enter hotel address..."
              rows={2}
              className="form-textarea"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={contactFormData.phone}
                onChange={(e) => handleContactChange('phone', e.target.value)}
                placeholder="+251XXXXXXXXXX"
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={contactFormData.email}
                onChange={(e) => handleContactChange('email', e.target.value)}
                placeholder="hotel@example.com"
                className="form-input"
              />
            </div>
          </div>
        </div>
        
        <div className="form-actions">
          <button onClick={handleSaveContact} className="btn btn-primary">
            <i className="fas fa-save"></i>
            Update Contact Info
          </button>
        </div>
      </div>

      {/* Social Media Management */}
      <div className="content-section">
        <h2>Social Media Management</h2>
        <div className="social-list">
          {socialFormData.map((social, index) => {
            return (
              <div key={index} className="social-item">
                <div className="social-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Platform</label>
                      <select
                        value={social.platform}
                        onChange={(e) => handleSocialChange(index, 'platform', e.target.value)}
                        className="form-input"
                      >
                        <option value="Facebook">Facebook</option>
                        <option value="Instagram">Instagram</option>
                        <option value="Twitter">Twitter</option>
                        <option value="LinkedIn">LinkedIn</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>URL</label>
                      <input
                        type="url"
                        value={social.url}
                        onChange={(e) => handleSocialChange(index, 'url', e.target.value)}
                        placeholder="https://..."
                        className="form-input"
                      />
                    </div>
                  </div>
                  
                  <div className="social-actions">
                    <button 
                      onClick={() => handleRemoveSocial(index)}
                      className="btn btn-delete"
                    >
                      <i className="fas fa-trash"></i>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="form-actions">
          <button onClick={handleAddSocial} className="btn btn-secondary">
            <i className="fas fa-plus"></i>
            Add Social Media
          </button>
          <button onClick={handleSaveSocial} className="btn btn-primary">
            <i className="fas fa-save"></i>
            Save Social Links
          </button>
        </div>
      </div>

      {/* Developer Information */}
      <div className="content-section">
        <h2>Developer Information</h2>
        <div className="content-grid">
          <div className="form-group">
            <label>Developer Name</label>
            <input
              type="text"
              value={developerFormData.name}
              onChange={(e) => handleDeveloperChange('name', e.target.value)}
              placeholder="Developer name..."
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>Developer URL</label>
            <input
              type="url"
              value={developerFormData.url}
              onChange={(e) => handleDeveloperChange('url', e.target.value)}
              placeholder="https://developer-website.com"
              className="form-input"
            />
          </div>
        </div>
        
        <div className="form-actions">
          <button onClick={handleSaveDeveloper} className="btn btn-primary">
            <i className="fas fa-save"></i>
            Update Developer Info
          </button>
        </div>
      </div>
    </div>
  );
}
