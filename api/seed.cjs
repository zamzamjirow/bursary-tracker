const mongoose = require('mongoose');
const { hash } = require('bcryptjs');

process.loadEnvFile();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection;
  const passwordHash = await hash('password123', 10);
  const now = new Date();

  async function addUser(name, email, role) {
    await db.collection('users').updateOne(
      { email },
      { $setOnInsert: { name, email, role, passwordHash, createdAt: now, updatedAt: now } },
      { upsert: true },
    );
    return db.collection('users').findOne({ email });
  }

  const provider = await addUser('Demo Provider', 'demo.provider@example.com', 'provider');
  await addUser('Demo Student', 'demo.student@example.com', 'student');

  for (let i = 1; i <= 12; i++) {
    const title = `Sample Bursary ${i}`;
    await db.collection('bursaries').updateOne(
      { title, providerId: provider._id },
      {
        $setOnInsert: {
          title,
          providerId: provider._id,
          description: 'Made-up bursary for testing',
          amount: 5000 * i,
          deadline: new Date(`2027-${String(i).padStart(2, '0')}-28`),
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  console.log('Seed complete');
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});