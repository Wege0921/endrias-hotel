import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '../../../../lib/postgresql';
import { SocialLinkDAO } from '../../../../lib/dao';
import { CacheService } from '../../../../lib/redis';
import { socialLinks, SocialLink } from '../../../../data/contact-data';

export async function GET() {
  try {
    // Try to get from cache first
    if (CacheService.isAvailable()) {
      const cachedData = await CacheService.getSocialLinks();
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

    // Fetch social links from database
    const dbSocialLinks = await SocialLinkDAO.findAll();

    // Transform database results to match SocialLink format
    const data: SocialLink[] = dbSocialLinks.map((link: any) => ({
      platform: link.platform,
      url: link.url,
      icon: link.icon
    }));

    // Cache the result
    if (CacheService.isAvailable()) {
      await CacheService.setSocialLinks(data);
    }

    return NextResponse.json({
      success: true,
      data,
      cached: false
    });
  } catch (error) {
    console.error('Error fetching social links:', error);
    // Fallback to in-memory data if database fails
    return NextResponse.json({
      success: true,
      data: socialLinks,
      fallback: true
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const newSocialLinks: SocialLink[] = await request.json();

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Update database with new social links
    await SocialLinkDAO.updateAll(newSocialLinks);

    // Update cache
    if (CacheService.isAvailable()) {
      await CacheService.setSocialLinks(newSocialLinks);
    }

    return NextResponse.json({
      success: true,
      message: 'Social links updated successfully in database',
      data: newSocialLinks,
      cached: CacheService.isAvailable()
    });
  } catch (error) {
    console.error('Error updating social links:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update social links in database' },
      { status: 500 }
    );
  }
}
