import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { verifyPassword, generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user by email
    const result = await executeQuery(
      'SELECT USER_ID, NAME, EMAIL, PASSWORD, ROLE FROM USERS WHERE EMAIL = :email',
      [email]
    );

    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user: any = result.rows[0];

    // Verify password
    const isValidPassword = await verifyPassword(password, user.PASSWORD);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.USER_ID,
      email: user.EMAIL,
      role: user.ROLE,
    });

    // Log the action
    await executeQuery(
      `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION) 
       VALUES (LOG_SEQ.NEXTVAL, :userId, :action)`,
      [user.USER_ID, 'USER_LOGIN']
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        userId: user.USER_ID,
        name: user.NAME,
        email: user.EMAIL,
        role: user.ROLE,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed: ' + error.message },
      { status: 500 }
    );
  }
}
