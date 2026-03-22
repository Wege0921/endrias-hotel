import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '../../../../lib/postgresql';
import { MenuCategoryDAO, MenuItemDAO } from '../../../../lib/dao';
import { CacheService } from '../../../../lib/redis';
import { menuData, MenuData } from '../../../../data/menu-data';

export async function GET() {
  try {
    // Try to get from cache first
    if (CacheService.isAvailable()) {
      const cachedData = await CacheService.getMenuData();
      if (cachedData) {
        return NextResponse.json({
          success: true,
          data: cachedData,
          cached: true
        });
      }
    }

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Fetch categories and items from database
    const categories = await MenuCategoryDAO.findAll();
    const items = await MenuItemDAO.findAll();

    // Transform database results to match MenuData format
    const menuData: MenuData = {};
    
    categories.forEach((category: any) => {
      menuData[category.name] = {
        title: category.title,
        description: category.description || '',
        items: items
          .filter((item: any) => item.category_id === category.id)
          .map((item: any) => ({
            name: item.name,
            price: item.price,
            description: item.description || '',
            weight: item.weight || '',
            prep: item.preparation || '',
            sides: item.sides || ''
          }))
      };
    });

    // Cache the result
    if (CacheService.isAvailable()) {
      await CacheService.setMenuData(menuData);
    }

    return NextResponse.json({
      success: true,
      data: menuData,
      cached: false
    });
  } catch (error) {
    console.error('Error fetching menu data:', error);
    // Fallback to in-memory data if database fails
    return NextResponse.json({
      success: true,
      data: menuData,
      fallback: true
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const newMenuData: MenuData = await request.json();

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Update database with new menu data
    await DatabaseService.transaction(async (client) => {
      // Clear existing menu items
      await client.query('DELETE FROM menu_items');
      
      // Update categories and insert new items
      for (const [categoryName, categoryData] of Object.entries(newMenuData)) {
        // Find or create category
        let category = await MenuCategoryDAO.findByName(categoryName);
        
        if (!category) {
          category = await MenuCategoryDAO.create({
            name: categoryName,
            title: categoryData.title,
            description: categoryData.description
          });
        } else {
          // Update existing category
          await MenuCategoryDAO.update(category.id, {
            name: categoryName,
            title: categoryData.title,
            description: categoryData.description
          });
        }

        // Insert menu items for this category
        for (let i = 0; i < categoryData.items.length; i++) {
          const item = categoryData.items[i];
          await MenuItemDAO.create({
            category_id: category.id,
            name: item.name,
            price: item.price,
            description: item.description,
            weight: item.weight,
            preparation: item.prep,
            sides: item.sides,
            sort_order: i
          });
        }
      }
    });

    // Update cache
    if (CacheService.isAvailable()) {
      await CacheService.setMenuData(newMenuData);
    }

    return NextResponse.json({
      success: true,
      message: 'Menu data updated successfully in database',
      data: newMenuData,
      cached: CacheService.isAvailable()
    });
  } catch (error) {
    console.error('Error updating menu data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update menu data in database' },
      { status: 500 }
    );
  }
}
