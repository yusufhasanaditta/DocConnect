import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { careDoctor, careHospital } from '../src/data/careData.ts';
import { openDb } from './db.ts';

/** Opens a doctor or hospital account after a person has checked the BMDC
 *  register by hand. The register has no public API, so this step stays manual.
 *  Usage: node server/addUser.ts doctor <doctor id> <phone> */
const [role, id, phone] = process.argv.slice(2);
const record = role === 'doctor' ? careDoctor(id) : role === 'hospital' ? careHospital(id) : undefined;
if (!record || !/^01[3-9]\d{8}$/.test(phone ?? '')) {
  console.error('Usage: node server/addUser.ts <doctor|hospital> <id from careData.ts> <01XXXXXXXXX>');
  process.exit(1);
}
const db = openDb(process.env.DATABASE ?? fileURLToPath(new URL('./data/docconnect.db', import.meta.url)), false);
const password = randomBytes(9).toString('base64url');
const user = await db.addUser(phone, password, record.name[0], role as 'doctor' | 'hospital', id);
db.close();
console.log(user ? `Account opened for ${user.name}. One-time view of the password: ${password}` : 'That phone number or person already has an account.');
