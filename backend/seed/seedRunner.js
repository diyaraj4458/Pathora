import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { Career } from '../models/Career.js';
import { AssessmentQuestion } from '../models/AssessmentQuestion.js';
import { User } from '../models/User.js';
import { CAREERS_SEED_DATA } from './careersData.js';
import { QUESTIONS_SEED_DATA } from './questionsData.js';

/**
 * Seeds career profiles, assessment questions, and optionally an initial admin account
 * using environment variables. Safe to run repeatedly (idempotent upserts).
 */
export async function seedDatabase({ seedAdmin = true } = {}) {
  let careersUpserted = 0;
  for (const career of CAREERS_SEED_DATA) {
    await Career.findOneAndUpdate(
      { slug: career.slug },
      { $set: career },
      { upsert: true, new: true, runValidators: true }
    );
    careersUpserted += 1;
  }

  let questionsUpserted = 0;
  for (const question of QUESTIONS_SEED_DATA) {
    await AssessmentQuestion.findOneAndUpdate(
      { order: question.order },
      { $set: question },
      { upsert: true, new: true, runValidators: true }
    );
    questionsUpserted += 1;
  }

  let adminStatus = 'skipped (ADMIN_EMAIL or ADMIN_PASSWORD not set)';
  if (seedAdmin && env.adminEmail && env.adminPassword) {
    const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
    if (!existingAdmin) {
      const passwordHash = await User.hashPassword(env.adminPassword);
      await User.create({
        name: env.adminName || 'Compass Admin',
        email: env.adminEmail.toLowerCase(),
        passwordHash,
        classLevel: 12,
        interests: ['Career Guidance'],
        role: 'admin',
        consentAccepted: true,
      });
      adminStatus = `created (${env.adminEmail})`;
    } else {
      adminStatus = `already exists (${env.adminEmail})`;
    }
  }

  return {
    careersUpserted,
    questionsUpserted,
    adminStatus,
  };
}

// Allow running directly via `npm run seed`
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  (async () => {
    try {
      await connectDB(env.mongodbUri);
      const summary = await seedDatabase({ seedAdmin: true });
      console.log('Seed complete:', summary);
      process.exit(0);
    } catch (error) {
      console.error('Seed failed:', error);
      process.exit(1);
    }
  })();
}
