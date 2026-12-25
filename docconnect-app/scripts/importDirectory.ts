import { placeOfDb, withDb } from '../server/withDb.ts';
import { collectedFile, createDirectory } from '../server/site/directory.ts';

/** Loads the collected hospitals, clinics and doctors into the database.
 *  Safe to run again: known entries are updated, nothing is entered twice, and
 *  what an admin or an owner changed stays as it is. Add DEMO=1 when the file
 *  on this computer holds the sample accounts.
 *  Usage: npm run directory:import        the file on this computer
 *         node --env-file=.env.live scripts/importDirectory.ts   the live one */
const file = collectedFile();
if (!file.places.length) { console.error('public/data/directory.json is missing. Run: npm run directory:collect'); process.exit(1); }
console.log(`Loading into the ${placeOfDb()}. Collected on ${file.asOf}.`);
const run = await withDb((db) => createDirectory(db.sql).load(file, 'Command line', Date.now()));
const row = (x: typeof run.places) => `${x.added} added, ${x.changed} changed, ${x.same} the same, ${x.skipped} left out`;
console.log(`Places:  ${row(run.places)}\nDoctors: ${row(run.doctors)}`);
