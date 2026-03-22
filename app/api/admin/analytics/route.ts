import { NextRequest, NextResponse } from 'next/server';
import { RealTimeAnalytics } from '../../../../lib/realtime-analytics';

export async function GET(request: NextRequest) {
  try {
    const analytics = RealTimeAnalytics.getInstance();
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') as 'hour' | 'day' | 'week' | 'month' || 'hour';
    const type = searchParams.get('type') || 'metrics';

    switch (type) {
      case 'metrics':
        const metrics = analytics.getRealTimeMetrics();
        return NextResponse.json({
          success: true,
          data: metrics
        });

      case 'popular-items':
        const limit = parseInt(searchParams.get('limit') || '10');
        const popularItems = analytics.getPopularItems(limit);
        return NextResponse.json({
          success: true,
          data: popularItems
        });

      case 'period':
        const periodData = analytics.getAnalyticsForPeriod(period);
        return NextResponse.json({
          success: true,
          data: periodData
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid analytics type'
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const analytics = RealTimeAnalytics.getInstance();
    const { type, data } = await request.json();

    switch (type) {
      case 'page_view':
        analytics.trackPageView(data);
        break;

      case 'menu_click':
        analytics.trackMenuClick(data);
        break;

      case 'contact_click':
        analytics.trackContactClick(data);
        break;

      case 'payment_click':
        analytics.trackPaymentClick(data);
        break;

      case 'search':
        analytics.trackSearch(data);
        break;

      case 'form_submit':
        analytics.trackFormSubmit(data);
        break;

      case 'error':
        analytics.trackError(data);
        break;

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid event type'
        }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully'
    });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track event' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const analytics = RealTimeAnalytics.getInstance();
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'clear-old-data':
        analytics.clearOldData();
        return NextResponse.json({
          success: true,
          message: 'Old data cleared successfully'
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Analytics management error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to perform action' },
      { status: 500 }
    );
  }
}
