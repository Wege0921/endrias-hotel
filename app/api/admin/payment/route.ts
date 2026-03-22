import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '../../../../lib/postgresql';
import { BankAccountDAO } from '../../../../lib/dao';
import { CacheService } from '../../../../lib/redis';
import { paymentData, BankInfo } from '../../../../data/payment-data';

export async function GET() {
  try {
    // Try to get from cache first
    if (CacheService.isAvailable()) {
      const cachedData = await CacheService.getBankAccounts();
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

    // Fetch bank accounts from database
    const dbBankAccounts = await BankAccountDAO.findAll();

    // Transform database results to match BankInfo format
    const data: BankInfo[] = dbBankAccounts.map((account: any) => ({
      name: account.bank_name,
      accountName: account.account_holder,
      accountNumber: account.account_number,
      qrCodeUrl: account.qr_code_url
    }));

    // Cache the result
    if (CacheService.isAvailable()) {
      await CacheService.setBankAccounts(data);
    }

    return NextResponse.json({
      success: true,
      data,
      cached: false
    });
  } catch (error) {
    console.error('Error fetching payment data:', error);
    // Fallback to in-memory data if database fails
    return NextResponse.json({
      success: true,
      data: paymentData,
      fallback: true
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const newPaymentData: BankInfo[] = await request.json();

    // Initialize database connection if not already connected
    if (DatabaseService.getStatus() === 'disconnected') {
      await DatabaseService.initialize();
    }

    // Transform BankInfo format to database format
    const bankAccounts = newPaymentData.map(account => ({
      bank_name: account.name,
      account_number: account.accountNumber,
      account_holder: account.accountName,
      qr_code_url: account.qrCodeUrl
    }));

    // Update database with new payment data
    await BankAccountDAO.updateAll(bankAccounts);

    // Update cache
    if (CacheService.isAvailable()) {
      await CacheService.setBankAccounts(newPaymentData);
    }

    return NextResponse.json({
      success: true,
      message: 'Payment data updated successfully in database',
      data: newPaymentData,
      cached: CacheService.isAvailable()
    });
  } catch (error) {
    console.error('Error updating payment data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update payment data in database' },
      { status: 500 }
    );
  }
}
