import { NextRequest, NextResponse } from 'next/server';
import { CacheService } from '../../../../lib/redis';
import { DatabaseService } from '../../../../lib/postgresql';

export async function GET() {
  try {
    const stats = await CacheService.getCacheStats();
    const systemHealth = await CacheService.getSystemHealth();
    const dbStatus = DatabaseService.getStatus();

    return NextResponse.json({
      success: true,
      data: {
        cache: stats,
        system: systemHealth,
        database: {
          status: dbStatus,
          connected: dbStatus === 'connected'
        }
      }
    });
  } catch (error) {
    console.error('Error fetching cache stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch cache stats' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'flush':
        await CacheService.flushCache();
        return NextResponse.json({
          success: true,
          message: 'Cache flushed successfully'
        });

      case 'invalidate':
        const type = searchParams.get('type');
        switch (type) {
          case 'menu':
            await CacheService.invalidateMenuData();
            break;
          case 'contact':
            await CacheService.invalidateContactInfo();
            break;
          case 'social':
            await CacheService.invalidateSocialLinks();
            break;
          case 'payment':
            await CacheService.invalidateBankAccounts();
            break;
          case 'developer':
            await CacheService.invalidateDeveloperInfo();
            break;
          case 'analytics':
            await CacheService.invalidateAnalyticsData();
            break;
          default:
            await CacheService.invalidateAll();
        }
        return NextResponse.json({
          success: true,
          message: `Cache invalidated for ${type || 'all'}`
        });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error managing cache:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to manage cache' },
      { status: 500 }
    );
  }
}
