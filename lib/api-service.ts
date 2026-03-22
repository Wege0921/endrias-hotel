// API Service for backend integration
export class ApiService {
  private static baseUrl = '/api/admin';

  // Menu Data
  static async getMenuData() {
    try {
      const response = await fetch(`${this.baseUrl}/menu`);
      const result = await response.json();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching menu data:', error);
      return null;
    }
  }

  static async updateMenuData(data: any) {
    try {
      const response = await fetch(`${this.baseUrl}/menu`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error updating menu data:', error);
      return false;
    }
  }

  // Contact Data
  static async getContactData() {
    try {
      const response = await fetch(`${this.baseUrl}/contact`);
      const result = await response.json();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching contact data:', error);
      return null;
    }
  }

  static async updateContactData(data: any) {
    try {
      const response = await fetch(`${this.baseUrl}/contact`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error updating contact data:', error);
      return false;
    }
  }

  // Social Links
  static async getSocialLinks() {
    try {
      const response = await fetch(`${this.baseUrl}/social`);
      const result = await response.json();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching social links:', error);
      return null;
    }
  }

  static async updateSocialLinks(data: any) {
    try {
      const response = await fetch(`${this.baseUrl}/social`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error updating social links:', error);
      return false;
    }
  }

  // Payment Data
  static async getPaymentData() {
    try {
      const response = await fetch(`${this.baseUrl}/payment`);
      const result = await response.json();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching payment data:', error);
      return null;
    }
  }

  static async updatePaymentData(data: any) {
    try {
      const response = await fetch(`${this.baseUrl}/payment`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error updating payment data:', error);
      return false;
    }
  }

  // Developer Info
  static async getDeveloperInfo() {
    try {
      const response = await fetch(`${this.baseUrl}/developer`);
      const result = await response.json();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching developer info:', error);
      return null;
    }
  }

  static async updateDeveloperInfo(data: any) {
    try {
      const response = await fetch(`${this.baseUrl}/developer`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error updating developer info:', error);
      return false;
    }
  }

  // Save all data at once
  static async saveAllData(data: {
    menu: any;
    contact: any;
    social: any;
    developer: any;
    payment: any;
  }) {
    try {
      const results = await Promise.allSettled([
        this.updateMenuData(data.menu),
        this.updateContactData(data.contact),
        this.updateSocialLinks(data.social),
        this.updateDeveloperInfo(data.developer),
        this.updatePaymentData(data.payment),
      ]);

      const successCount = results.filter(result => 
        result.status === 'fulfilled' && result.value === true
      ).length;

      return successCount === results.length;
    } catch (error) {
      console.error('Error saving all data:', error);
      return false;
    }
  }

  // Load all data at once
  static async loadAllData() {
    try {
      const results = await Promise.allSettled([
        this.getMenuData(),
        this.getContactData(),
        this.getSocialLinks(),
        this.getDeveloperInfo(),
        this.getPaymentData(),
      ]);

      return {
        menu: results[0].status === 'fulfilled' ? results[0].value : null,
        contact: results[1].status === 'fulfilled' ? results[1].value : null,
        social: results[2].status === 'fulfilled' ? results[2].value : null,
        developer: results[3].status === 'fulfilled' ? results[3].value : null,
        payment: results[4].status === 'fulfilled' ? results[4].value : null,
      };
    } catch (error) {
      console.error('Error loading all data:', error);
      return {
        menu: null,
        contact: null,
        social: null,
        developer: null,
        payment: null,
      };
    }
  }
}
