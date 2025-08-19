import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seed() {
  console.log('Starting database seeding...');

  // Sample zodiac signs
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
  ];

  // Sample interests
  const interestsPool = [
    'music', 'travel', 'reading', 'sports', 'cooking', 'gaming',
    'hiking', 'photography', 'art', 'movies', 'dancing', 'writing',
  ];

  // Sample locations
  const locations = [
    { latitude: 40.7128, longitude: -74.0060 },
    { latitude: 40.7282, longitude: -73.9890 },
    { latitude: 40.7357, longitude: -74.0082 },
    { latitude: 40.7051, longitude: -74.0139 },
    { latitude: 40.7484, longitude: -73.9857 },
  ];

  // Generate 50 users
  const users = Array.from({ length: 50 }, (_, i) => ({
    id: uuidv4(),
    email: `user${i + 1}@cosmic-hearts.com`,
    passwordHash: bcrypt.hashSync('Password123!', 10),
    fullName: `User ${i + 1}`,
    bio: `Loves ${interestsPool[i % interestsPool.length]} and meeting new people!`,
    zodiacSign: zodiacSigns[i % zodiacSigns.length],
    gender: i % 2 === 0 ? 'Male' : 'Female',
    dob: new Date(1990 + (i % 20), (i % 12) + 1, (i % 28) + 1),
    interests: [
      interestsPool[i % interestsPool.length],
      interestsPool[(i + 1) % interestsPool.length],
      interestsPool[(i + 2) % interestsPool.length],
    ],
    phone: `+1-555-010${i.toString().padStart(2, '0')}`,
    isVerified: i % 3 === 0,
    role: i === 0 ? 'admin' : 'user',
    latitude: locations[i % locations.length].latitude,
    longitude: locations[i % locations.length].longitude,
    dailyLikeCount: 0,
    lastLikeReset: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  }));

  // Clear existing users (optional)
  await prisma.user.deleteMany({});
  console.log('Cleared existing users.');

  // Insert users
  await prisma.user.createMany({
    data: users,
  });
  console.log('Inserted 50 users.');

  console.log('Seeding completed successfully!');
}

seed()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });