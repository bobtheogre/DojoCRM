// src/scripts/setup-database.ts
import { db } from '../db/connection';
import { sql } from 'drizzle-orm';
import { 
  organizations, 
  martialArtsStyles, 
  beltRanks, 
  locations,
  programs,
  users
} from '../db/schema';

async function setupDatabase() {
  console.log('🚀 Setting up database with initial data...');

  try {
    // Test connection
    console.log('📡 Testing database connection...');
    const testResult = await db.execute(sql`SELECT 1 as test`);
    console.log('✅ Database connection successful');

    // Insert default martial arts styles
    console.log('🥋 Creating martial arts styles...');
    const karate = await db.insert(martialArtsStyles).values({
      name: 'Karate',
      description: 'Traditional Japanese martial art focusing on striking techniques',
      originCountry: 'Japan'
    }).returning().then(rows => rows[0]);

    const taekwondo = await db.insert(martialArtsStyles).values({
      name: 'Taekwondo',
      description: 'Korean martial art known for dynamic kicking techniques',
      originCountry: 'South Korea'
    }).returning().then(rows => rows[0]);

    const bjj = await db.insert(martialArtsStyles).values({
      name: 'Brazilian Jiu-Jitsu',
      description: 'Ground fighting and grappling martial art',
      originCountry: 'Brazil'
    }).returning().then(rows => rows[0]);

    console.log('✅ Martial arts styles created');

    // Create belt ranks for Karate
    console.log('🎗️ Creating belt ranks for Karate...');
    const karateBelts = [
      { name: 'White Belt', color: 'White', orderIndex: 1 },
      { name: 'Yellow Belt', color: 'Yellow', orderIndex: 2 },
      { name: 'Orange Belt', color: 'Orange', orderIndex: 3 },
      { name: 'Green Belt', color: 'Green', orderIndex: 4 },
      { name: 'Blue Belt', color: 'Blue', orderIndex: 5 },
      { name: 'Brown Belt', color: 'Brown', orderIndex: 6 },
      { name: 'Black Belt 1st Dan', color: 'Black', orderIndex: 7 },
      { name: 'Black Belt 2nd Dan', color: 'Black', orderIndex: 8 },
    ];

    for (const belt of karateBelts) {
      await db.insert(beltRanks).values({
        martialArtsStyleId: karate.id,
        ...belt
      });
    }

    // Create belt ranks for Taekwondo
    console.log('🎗️ Creating belt ranks for Taekwondo...');
    const taekwondoBelts = [
      { name: 'White Belt', color: 'White', orderIndex: 1 },
      { name: 'White Belt Yellow Stripe', color: 'White/Yellow', orderIndex: 2 },
      { name: 'Yellow Belt', color: 'Yellow', orderIndex: 3 },
      { name: 'Yellow Belt Green Stripe', color: 'Yellow/Green', orderIndex: 4 },
      { name: 'Green Belt', color: 'Green', orderIndex: 5 },
      { name: 'Green Belt Blue Stripe', color: 'Green/Blue', orderIndex: 6 },
      { name: 'Blue Belt', color: 'Blue', orderIndex: 7 },
      { name: 'Blue Belt Red Stripe', color: 'Blue/Red', orderIndex: 8 },
      { name: 'Red Belt', color: 'Red', orderIndex: 9 },
      { name: 'Red Belt Black Stripe', color: 'Red/Black', orderIndex: 10 },
      { name: 'Black Belt 1st Dan', color: 'Black', orderIndex: 11 },
    ];

    for (const belt of taekwondoBelts) {
      await db.insert(beltRanks).values({
        martialArtsStyleId: taekwondo.id,
        ...belt
      });
    }

    console.log('✅ Belt ranks created');

    // Create a sample organization
    console.log('🏢 Creating sample organization...');
    const sampleOrg = await db.insert(organizations).values({
      name: 'Elite Martial Arts Academy',
      slug: 'elite-martial-arts',
      description: 'Premier martial arts training facility',
      email: 'info@elitemartialarts.com',
      phone: '(555) 123-4567',
      addressLine1: '123 Dojo Street',
      city: 'Martial City',
      state: 'CA',
      postalCode: '90210',
      website: 'https://elitemartialarts.com'
    }).returning().then(rows => rows[0]);

    console.log('✅ Sample organization created');

    // Create a location for the organization
    console.log('📍 Creating location...');
    const mainLocation = await db.insert(locations).values({
      organizationId: sampleOrg.id,
      name: 'Main Dojo',
      slug: 'main-dojo',
      addressLine1: '123 Dojo Street',
      city: 'Martial City',
      state: 'CA',
      postalCode: '90210',
      capacity: 50
    }).returning().then(rows => rows[0]);

    console.log('✅ Location created');

    // Create programs
    console.log('📚 Creating programs...');
    await db.insert(programs).values([
      {
        organizationId: sampleOrg.id,
        locationId: mainLocation.id,
        martialArtsStyleId: karate.id,
        name: 'Adult Karate',
        description: 'Traditional karate for adults',
        ageGroupMin: 18,
        ageGroupMax: 65,
        monthlyFee: '120.00',
        registrationFee: '50.00',
        maxStudents: 25
      },
      {
        organizationId: sampleOrg.id,
        locationId: mainLocation.id,
        martialArtsStyleId: karate.id,
        name: 'Kids Karate',
        description: 'Fun karate classes for children',
        ageGroupMin: 6,
        ageGroupMax: 17,
        monthlyFee: '100.00',
        registrationFee: '40.00',
        maxStudents: 20
      },
      {
        organizationId: sampleOrg.id,
        locationId: mainLocation.id,
        martialArtsStyleId: taekwondo.id,
        name: 'Olympic Taekwondo',
        description: 'Competition-focused taekwondo training',
        ageGroupMin: 12,
        ageGroupMax: 30,
        monthlyFee: '140.00',
        registrationFee: '60.00',
        maxStudents: 15
      }
    ]);

    console.log('✅ Programs created');

    console.log('🎉 Database setup completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Created 3 martial arts styles');
    console.log('- Created belt ranking systems');
    console.log('- Created sample organization and location');
    console.log('- Created 3 training programs');

  } catch (error) {
    console.error('❌ Database setup failed:', error);
    throw error;
  }
}

// Run setup if this script is called directly
if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('✨ Setup complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Setup failed:', error);
      process.exit(1);
    });
}

export { setupDatabase };
