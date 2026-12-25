import { randomBytes } from 'node:crypto';
import { careDoctor, careHospital } from '../src/data/careData.ts';
import { placeOfDb, withDb } from './withDb.ts';

/** Opens a doctor, hospital or platform admin account after a person has checked the BMDC
 *  register by hand. The register has no public API, so this step stays manual.
 *  Usage: node server/addUser.ts doctor <doctor id> <phone>
 *         node server/addUser.ts super owner <phone>   then sign in at /admin
 *  For the live site: node --env-file=.env.live server/addUser.ts super owner <phone>
 *  Clinics open their own accounts on the site; their admins add the staff. */
const [role, id, phone] = process.argv.slice(2);
const record = role === 'super' ? { name: ['Platform admin'] } : role === 'doctor' ? careDoctor(id) : role === 'hospital' ? careHospital(id) : undefined;
if (!record || !/^01[3-9]\d{8}$/.test(phone ?? '')) {
  console.error('Usage: node server/addUser.ts <doctor|hospital|super> <id from careData.ts, or any id for super> <01XXXXXXXXX>');
  process.exit(1);
}
const password = randomBytes(9).toString('base64url');
const user = await withDb((db) => db.addUser(phone, password, record.name[0], role as 'doctor' | 'hospital' | 'super', id));
console.log(user ? `Account opened for ${user.name} in the ${placeOfDb()}. One-time view of the password: ${password}` : 'That phone number or person already has an account.');
