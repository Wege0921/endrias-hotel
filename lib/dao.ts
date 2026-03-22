import { DatabaseService } from './postgresql';

// Data Access Object for Menu Categories
export class MenuCategoryDAO {
  public static async findAll() {
    const query = `
      SELECT id, name, title, description, created_at, updated_at
      FROM menu_categories
      ORDER BY sort_order ASC, name ASC
    `;
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  public static async findById(id: string) {
    const query = `
      SELECT id, name, title, description, created_at, updated_at
      FROM menu_categories
      WHERE id = $1
    `;
    const result = await DatabaseService.query(query, [id]);
    return result.rows[0] || null;
  }

  public static async findByName(name: string) {
    const query = `
      SELECT id, name, title, description, created_at, updated_at
      FROM menu_categories
      WHERE name = $1
    `;
    const result = await DatabaseService.query(query, [name]);
    return result.rows[0] || null;
  }

  public static async create(data: { name: string; title: string; description?: string }) {
    const query = `
      INSERT INTO menu_categories (name, title, description)
      VALUES ($1, $2, $3)
      RETURNING id, name, title, description, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [data.name, data.title, data.description]);
    return result.rows[0];
  }

  public static async update(id: string, data: { name?: string; title?: string; description?: string }) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.title !== undefined) {
      fields.push(`title = $${paramIndex++}`);
      values.push(data.title);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }

    if (fields.length === 0) return null;

    const query = `
      UPDATE menu_categories
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, name, title, description, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }

  public static async delete(id: string) {
    const query = `DELETE FROM menu_categories WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return result.rowCount > 0;
  }
}

// Data Access Object for Menu Items
export class MenuItemDAO {
  public static async findAll() {
    const query = `
      SELECT mi.id, mi.category_id, mi.name, mi.price, mi.description, 
             mi.weight, mi.preparation, mi.sides, mi.sort_order, mi.is_active,
             mi.created_at, mi.updated_at,
             mc.name as category_name, mc.title as category_title
      FROM menu_items mi
      JOIN menu_categories mc ON mi.category_id = mc.id
      WHERE mi.is_active = true
      ORDER BY mc.sort_order ASC, mi.sort_order ASC, mi.name ASC
    `;
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  public static async findByCategory(categoryId: string) {
    const query = `
      SELECT id, category_id, name, price, description, weight, preparation, sides, sort_order, is_active, created_at, updated_at
      FROM menu_items
      WHERE category_id = $1 AND is_active = true
      ORDER BY sort_order ASC, name ASC
    `;
    const result = await DatabaseService.query(query, [categoryId]);
    return result.rows;
  }

  public static async findById(id: string) {
    const query = `
      SELECT id, category_id, name, price, description, weight, preparation, sides, sort_order, is_active, created_at, updated_at
      FROM menu_items
      WHERE id = $1
    `;
    const result = await DatabaseService.query(query, [id]);
    return result.rows[0] || null;
  }

  public static async create(data: {
    category_id: string;
    name: string;
    price: string;
    description?: string;
    weight?: string;
    preparation?: string;
    sides?: string;
    sort_order?: number;
  }) {
    const query = `
      INSERT INTO menu_items (category_id, name, price, description, weight, preparation, sides, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, category_id, name, price, description, weight, preparation, sides, sort_order, is_active, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [
      data.category_id,
      data.name,
      data.price,
      data.description,
      data.weight,
      data.preparation,
      data.sides,
      data.sort_order || 0
    ]);
    return result.rows[0];
  }

  public static async update(id: string, data: Partial<{
    category_id: string;
    name: string;
    price: string;
    description: string;
    weight: string;
    preparation: string;
    sides: string;
    sort_order: number;
    is_active: boolean;
  }>) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE menu_items
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, category_id, name, price, description, weight, preparation, sides, sort_order, is_active, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }

  public static async delete(id: string) {
    const query = `DELETE FROM menu_items WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return result.rowCount > 0;
  }
}

// Data Access Object for Contact Info
export class ContactInfoDAO {
  public static async find() {
    const query = `
      SELECT id, hotel_name, address, phone, email, created_at, updated_at
      FROM contact_info
      ORDER BY updated_at DESC
      LIMIT 1
    `;
    const result = await DatabaseService.query(query);
    return result.rows[0] || null;
  }

  public static async create(data: { hotel_name?: string; address: string; phone: string; email: string }) {
    const query = `
      INSERT INTO contact_info (hotel_name, address, phone, email)
      VALUES ($1, $2, $3, $4)
      RETURNING id, hotel_name, address, phone, email, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [
      data.hotel_name || 'Endrias Hotel',
      data.address,
      data.phone,
      data.email
    ]);
    return result.rows[0];
  }

  public static async update(id: string, data: Partial<{
    hotel_name: string;
    address: string;
    phone: string;
    email: string;
  }>) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE contact_info
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, hotel_name, address, phone, email, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }
}

// Data Access Object for Social Links
export class SocialLinkDAO {
  public static async findAll() {
    const query = `
      SELECT id, platform, url, icon, sort_order, is_active, created_at, updated_at
      FROM social_links
      WHERE is_active = true
      ORDER BY sort_order ASC, platform ASC
    `;
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  public static async create(data: { platform: string; url: string; icon: string; sort_order?: number }) {
    const query = `
      INSERT INTO social_links (platform, url, icon, sort_order)
      VALUES ($1, $2, $3, $4)
      RETURNING id, platform, url, icon, sort_order, is_active, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [
      data.platform,
      data.url,
      data.icon,
      data.sort_order || 0
    ]);
    return result.rows[0];
  }

  public static async update(id: string, data: Partial<{
    platform: string;
    url: string;
    icon: string;
    sort_order: number;
    is_active: boolean;
  }>) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE social_links
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, platform, url, icon, sort_order, is_active, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }

  public static async delete(id: string) {
    const query = `DELETE FROM social_links WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return result.rowCount > 0;
  }

  public static async updateAll(socialLinks: Array<{ platform: string; url: string; icon: string }>) {
    return await DatabaseService.transaction(async (client) => {
      // Clear existing links
      await client.query('DELETE FROM social_links');
      
      // Insert new links
      for (let i = 0; i < socialLinks.length; i++) {
        const link = socialLinks[i];
        await client.query(
          'INSERT INTO social_links (platform, url, icon, sort_order) VALUES ($1, $2, $3, $4)',
          [link.platform, link.url, link.icon, i]
        );
      }
      
      return true;
    });
  }
}

// Data Access Object for Bank Accounts
export class BankAccountDAO {
  public static async findAll() {
    const query = `
      SELECT id, bank_name, account_number, account_holder, qr_code_url, is_active, sort_order, created_at, updated_at
      FROM bank_accounts
      WHERE is_active = true
      ORDER BY sort_order ASC, bank_name ASC
    `;
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  public static async create(data: {
    bank_name: string;
    account_number: string;
    account_holder: string;
    qr_code_url?: string;
    sort_order?: number;
  }) {
    const query = `
      INSERT INTO bank_accounts (bank_name, account_number, account_holder, qr_code_url, sort_order)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, bank_name, account_number, account_holder, qr_code_url, is_active, sort_order, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [
      data.bank_name,
      data.account_number,
      data.account_holder,
      data.qr_code_url,
      data.sort_order || 0
    ]);
    return result.rows[0];
  }

  public static async update(id: string, data: Partial<{
    bank_name: string;
    account_number: string;
    account_holder: string;
    qr_code_url: string;
    sort_order: number;
    is_active: boolean;
  }>) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE bank_accounts
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, bank_name, account_number, account_holder, qr_code_url, is_active, sort_order, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }

  public static async delete(id: string) {
    const query = `DELETE FROM bank_accounts WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return result.rowCount > 0;
  }

  public static async updateAll(bankAccounts: Array<{
    bank_name: string;
    account_number: string;
    account_holder: string;
    qr_code_url?: string;
  }>) {
    return await DatabaseService.transaction(async (client) => {
      // Clear existing accounts
      await client.query('DELETE FROM bank_accounts');
      
      // Insert new accounts
      for (let i = 0; i < bankAccounts.length; i++) {
        const account = bankAccounts[i];
        await client.query(
          'INSERT INTO bank_accounts (bank_name, account_number, account_holder, qr_code_url, sort_order) VALUES ($1, $2, $3, $4, $5)',
          [account.bank_name, account.account_number, account.account_holder, account.qr_code_url, i]
        );
      }
      
      return true;
    });
  }
}

// Data Access Object for Developer Info
export class DeveloperInfoDAO {
  public static async find() {
    const query = `
      SELECT id, name, url, created_at, updated_at
      FROM developer_info
      ORDER BY updated_at DESC
      LIMIT 1
    `;
    const result = await DatabaseService.query(query);
    return result.rows[0] || null;
  }

  public static async create(data: { name: string; url: string }) {
    const query = `
      INSERT INTO developer_info (name, url)
      VALUES ($1, $2)
      RETURNING id, name, url, created_at, updated_at
    `;
    const result = await DatabaseService.query(query, [data.name, data.url]);
    return result.rows[0];
  }

  public static async update(id: string, data: { name?: string; url?: string }) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE developer_info
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, name, url, created_at, updated_at
    `;
    values.push(id);

    const result = await DatabaseService.query(query, values);
    return result.rows[0] || null;
  }
}
