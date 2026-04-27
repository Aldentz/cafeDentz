import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret');

// Hash password with formula: username + !@#$% + password
export async function hashPassword(username, password) {
  const combined = `${username}!@#$%${password}`;
  return await bcrypt.hash(combined, 10);
}

// Verify password with formula: username + !@#$% + password
export async function verifyPassword(username, password, hash) {
  const combined = `${username}!@#$%${password}`;
  return await bcrypt.compare(combined, hash);
}

// Generate JWT token
export async function generateToken(user) {
  const token = await new SignJWT({
    id: user.id,
    username: user.username,
    role: user.role,
    full_name: user.full_name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
  return token;
}

// Verify JWT token
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

// Get current user from cookies
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    if (!token) return null;
    return await verifyToken(token);
  } catch {
    return null;
  }
}

// Check if user has required role
export function hasRole(user, roles) {
  if (!user) return false;
  if (typeof roles === 'string') roles = [roles];
  return roles.includes(user.role);
}
