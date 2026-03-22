import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '../../../../lib/postgresql';
import { DeveloperInfoDAO } from '../../../../lib/dao';
import { developerInfo } from '../../../../data/contact-data';

export async function GET() {
  try {
    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Fetch developer info from database
    const dbDeveloperInfo = await DeveloperInfoDAO.find();

    // Transform database result to match expected format
    const data = dbDeveloperInfo ? {
      name: dbDeveloperInfo.name,
      url: dbDeveloperInfo.url
    } : developerInfo;

    return NextResponse.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching developer info:', error);
    // Fallback to in-memory data if database fails
    return NextResponse.json({
      success: true,
      data: developerInfo,
      fallback: true
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const newDeveloperInfo = await request.json();

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Update database with new developer info
    const existingDeveloper = await DeveloperInfoDAO.find();
    
    if (existingDeveloper) {
      await DeveloperInfoDAO.update(existingDeveloper.id, newDeveloperInfo);
    } else {
      await DeveloperInfoDAO.create(newDeveloperInfo);
    }

    return NextResponse.json({
      success: true,
      message: 'Developer info updated successfully in database',
      data: newDeveloperInfo
    });
  } catch (error) {
    console.error('Error updating developer info:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update developer info in database' },
      { status: 500 }
    );
  }
}
