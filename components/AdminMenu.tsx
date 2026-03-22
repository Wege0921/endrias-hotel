'use client';

import { useState } from 'react';
import { menuData, MenuItem, MenuData } from '../data/menu-data';

interface AdminMenuProps {
  onMenuDataUpdate: (newData: MenuData) => void;
}

export default function AdminMenu({ onMenuDataUpdate }: AdminMenuProps) {
  const [activeCategory, setActiveCategory] = useState<string>('beef');
  const [editingItem, setEditingItem] = useState<{ category: string; index: number } | null>(null);
  const [formData, setFormData] = useState<MenuItem>({
    name: '',
    price: '',
    description: '',
    weight: '',
    prep: '',
    sides: ''
  });

  const categories = Object.keys(menuData) as Array<keyof MenuData>;

  const handleAddItem = () => {
    if (!formData.name || !formData.price) {
      alert('Please fill in at least name and price');
      return;
    }

    const updatedData = { ...menuData };
    if (updatedData[activeCategory as keyof MenuData]) {
      updatedData[activeCategory as keyof MenuData].items.push({ ...formData });
      onMenuDataUpdate(updatedData);
      
      // Reset form
      setFormData({
        name: '',
        price: '',
        description: '',
        weight: '',
        prep: '',
        sides: ''
      });
    }
  };

  const handleEditItem = (category: keyof MenuData, index: number) => {
    const item = menuData[category].items[index];
    setEditingItem({ category, index });
    setFormData(item);
  };

  const handleUpdateItem = () => {
    if (!editingItem) return;

    const updatedData = { ...menuData };
    updatedData[editingItem.category as keyof MenuData].items[editingItem.index] = { ...formData };
    onMenuDataUpdate(updatedData);
    
    setEditingItem(null);
    setFormData({
      name: '',
      price: '',
      description: '',
      weight: '',
      prep: '',
      sides: ''
    });
  };

  const handleDeleteItem = (category: keyof MenuData, index: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const updatedData = { ...menuData };
      updatedData[category as keyof MenuData].items.splice(index, 1);
      onMenuDataUpdate(updatedData);
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      price: '',
      description: '',
      weight: '',
      prep: '',
      sides: ''
    });
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Menu Management</h1>
        <p>Add, edit, or remove menu items</p>
      </div>

      <div className="admin-content">
        {/* Category Selector */}
        <div className="category-selector">
          <label>Select Category:</label>
          <select 
            value={activeCategory} 
            onChange={(e) => setActiveCategory(e.target.value)}
            className="category-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {menuData[category].title}
              </option>
            ))}
          </select>
        </div>

        {/* Add/Edit Form */}
        <div className="menu-form">
          <h3>
            {editingItem ? 'Edit Item' : 'Add New Item'} - {menuData[activeCategory].title}
          </h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Item Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Special Beef Platter"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Price *</label>
              <input
                type="text"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g., ETB 850"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the item..."
                rows={3}
                className="form-textarea"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Weight</label>
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  placeholder="e.g., 400g"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Preparation</label>
                <input
                  type="text"
                  value={formData.prep}
                  onChange={(e) => setFormData({ ...formData, prep: e.target.value })}
                  placeholder="e.g., Grilled"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Sides</label>
              <input
                type="text"
                value={formData.sides}
                onChange={(e) => setFormData({ ...formData, sides: e.target.value })}
                placeholder="e.g., Rice, vegetables, sauce"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-actions">
            {editingItem ? (
              <>
                <button onClick={handleUpdateItem} className="btn btn-primary">
                  <i className="fas fa-save"></i>
                  Update Item
                </button>
                <button onClick={handleCancelEdit} className="btn btn-secondary">
                  <i className="fas fa-times"></i>
                  Cancel
                </button>
              </>
            ) : (
              <button onClick={handleAddItem} className="btn btn-primary">
                <i className="fas fa-plus"></i>
                Add Item
              </button>
            )}
          </div>
        </div>

        {/* Current Items List */}
        <div className="items-list">
          <h3>Current Items in {menuData[activeCategory].title}</h3>
          <div className="items-grid">
            {menuData[activeCategory as keyof MenuData].items.map((item: MenuItem, index: number) => (
              <div key={index} className="item-card">
                <div className="item-header">
                  <h4>{item.name}</h4>
                  <span className="item-price">{item.price}</span>
                </div>
                
                {item.description && (
                  <p className="item-description">{item.description}</p>
                )}
                
                {(item.weight || item.prep || item.sides) && (
                  <div className="item-details">
                    {item.weight && <span><strong>Weight:</strong> {item.weight}</span>}
                    {item.prep && <span><strong>Prep:</strong> {item.prep}</span>}
                    {item.sides && <span><strong>Sides:</strong> {item.sides}</span>}
                  </div>
                )}
                
                <div className="item-actions">
                  <button 
                    onClick={() => handleEditItem(activeCategory, index)}
                    className="btn btn-edit"
                  >
                    <i className="fas fa-edit"></i>
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteItem(activeCategory, index)}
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
    </div>
  );
}
