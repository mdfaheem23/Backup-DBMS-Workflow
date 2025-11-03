import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';
import oracledb from 'oracledb';
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role } = body;

    // Validate input
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!['employer', 'worker'].includes(role.toLowerCase())) {
      return NextResponse.json(
        { error: 'Role must be either employer or worker' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await executeQuery(
      'SELECT USER_ID FROM USERS WHERE EMAIL = :email',
      [email]
    );

    if (existingUser.rows && existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert new user
    const result = await executeQuery(
      `INSERT INTO USERS (USER_ID, NAME, EMAIL, PASSWORD, ROLE)
       VALUES (USER_SEQ.NEXTVAL, :1, :2, :3, :4)
       RETURNING USER_ID INTO :5`,
      [
        name,
        email,
        hashedPassword,
        role.toUpperCase(),
        { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      ]
    );

    const userId = result.outBinds?.id?.[0];

    // Generate JWT token
    const token = generateToken({
      userId: userId,
      email,
      role: role.toUpperCase(),
    });

    // Log the action
    await executeQuery(
      `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION) 
       VALUES (LOG_SEQ.NEXTVAL, :userId, :action)`,
      [userId, 'USER_SIGNUP']
    );

    return NextResponse.json({
      success: true,
      token,
      user: { userId, name, email, role: role.toUpperCase() },
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Registration failed: ' + error.message },
      { status: 500 }
    );
  }
}
