import { createReadStream } from 'fs';
import csv from 'csv-parser';
import { Redis } from '@upstash/redis';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// 1. Debug Check: Did the keys load?
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  console.error("❌ ERROR: Could not find Upstash keys in .env.local");
  console.error("   Make sure the file exists and has UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN");
  process.exit(1);
}

// 2. Connect to Database
const redis = new Redis({ url, token });
const results = [];

console.log("🎅 Reading Santa List...");

// Note: Ensure your CSV file is named 'santa_data.csv' or change this line
createReadStream('sample-data.csv') 
  .pipe(csv())
  .on('data', (data) => results.push(data))
  .on('end', async () => {
    if (results.length === 0) {
      console.error("⚠️  CSV appears empty or wasn't found!");
      return;
    }

    console.log(`🎁 Found ${results.length} elves. Uploading to Database...`);
    
    // Clear old data so we don't have duplicates
    await redis.del('opened_gifts_list'); 

    for (const row of results) {
      // Clean up the keys to ensure no whitespace issues
      const code = row.code?.trim();
      const name = row.employeeName?.trim();
      const assigned = row.assignedSanta?.trim();

      if(code) {
        await redis.set(`santa:${code}`, { name, assigned });
        console.log(`   Uploaded: ${code}`);
      }
    }
    
    console.log('🎄 Database seeded successfully!');
  });