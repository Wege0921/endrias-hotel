import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '../../../../lib/postgresql';
import { ContactInfoDAO } from '../../../../lib/dao';
import { CacheService } from '../../../../lib/redis';
import { contactData, ContactInfo } from '../../../../data/contact-data';

export async function GET() {
  try {
    // Try to get from cache first
    if (CacheService.isAvailable()) {
      const cachedData = await CacheService.getContactInfo();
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

    // Fetch contact info from database
    const contactInfo = await ContactInfoDAO.find();

    // Transform database result to match ContactInfo format
    const data: ContactInfo = contactInfo ? {
      address: contactInfo.address,
      phone: contactInfo.phone,
      email: contactInfo.email
    } : contactData;

    // Cache the result
    if (CacheService.isAvailable()) {
      await CacheService.setContactInfo(data);
    }

    return NextResponse.json({
      success: true,
      data,
      cached: false
    });
  } catch (error) {
    console.error('Error fetching contact data:', error);
    // Fallback to in-memory data if database fails
    return NextResponse.json({
      success: true,
      data: contactData,
      fallback: true
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const newContactData: ContactInfo = await request.json();

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Update database with new contact data
    const existingContact = await ContactInfoDAO.find();
    
    if (existingContact) {
      await ContactInfoDAO.update(existingContact.id, newContactData);
    } else {
      await ContactInfoDAO.create(newContactData);
    }

    // Update cache
    if (CacheService.isAvailable()) {
      await CacheService.setContactInfo(newContactData);
    }

    return NextResponse.json({
      success: true,
      message: 'Contact data updated successfully in database',
      data: newContactData,
      cached: CacheService.isAvailable()
    });
  } catch (error) {
    console.error('Error updating contact data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update contact data in database' },
      { status: 500 }
    );
  }
}
