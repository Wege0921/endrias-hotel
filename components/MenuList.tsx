import { MenuItem } from '../data/menu-data';

interface MenuListProps {
  category: string;
  menuData: any;
  activeFoodMenu: string | null;
  activeMenu: string | null;
  activeAlcoholicMenu: string | null;
  renderMenuItem: (item: MenuItem, index: number, category: string) => React.ReactElement;
  onBackClick?: () => void;
}

export default function MenuList({ 
  category, 
  menuData, 
  activeFoodMenu, 
  activeMenu, 
  activeAlcoholicMenu,
  renderMenuItem,
  onBackClick
}: MenuListProps) {
  if (!menuData[category]) return null;

  const isVisible = activeFoodMenu === category || activeMenu === category || activeAlcoholicMenu === category;

  if (!isVisible) return null;

  return (
    <div className="menu-list">
      <div className="menu-list-header">
        {onBackClick && (
          <button 
            className="back-btn" 
            onClick={onBackClick}
            title="Back to main menu"
          >
            <i className="fas fa-arrow-left"></i>
            Back
          </button>
        )}
        <h3>{menuData[category].title}</h3>
      </div>
      <div className="menu-items">
        {menuData[category].items.map((item: MenuItem, index: number) => 
          renderMenuItem(item, index, category)
        )}
      </div>
    </div>
  );
}
