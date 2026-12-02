import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { userRepository } from '../repositories/userRepository.js';

const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() || 'Spark Watch Admin';
const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  || !password || password.length < 12 || Buffer.byteLength(password) > 72) {
  console.error('Set BOOTSTRAP_ADMIN_EMAIL and a password of at least 12 characters and at most 72 bytes.');
  process.exitCode = 1;
} else {
  try {
    await connectDatabase();
    let account = await userRepository.findByEmail(email);

    if (!account) {
      try {
        account = await userRepository.create({ name, email, password, role: 'admin' });
        console.log('Admin account created.');
      } catch (error) {
        if (error.code !== 'DUPLICATE_EMAIL') throw error;
        account = await userRepository.findByEmail(email);
        if (!account) throw error;
      }
    }

    if (account.role !== 'admin') {
      console.error('This email already belongs to a non-admin account.');
      process.exitCode = 1;
    } else if (!(await userRepository.verifyPassword(password, account.password_hash))) {
      console.error('An admin already exists at this email with a different password.');
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('Admin setup failed.', error.name, error.code ?? '');
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}
