import mongoose from 'mongoose';
import { randomUUID } from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env relative to backend root
dotenv.config({ path: path.join(__dirname, '../.env') });

const UUID_REGEX = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/;

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/freight-iq';
  console.log('Connecting to MongoDB...');
  await mongoose.connect(uri);
  
  // Define a minimal schema
  const ShipmentSchema = new mongoose.Schema({
    trackingToken: String
  }, { strict: false });
  
  // If the model is already compiled, use it, else compile it
  const Shipment = mongoose.models.Shipment || mongoose.model('Shipment', ShipmentSchema);
  
  const shipments = await Shipment.find();
  let updatedCount = 0;
  
  for (const shipment of shipments) {
    let tokenPart = shipment.trackingToken || '';
    if (tokenPart.startsWith('TRK-')) {
      tokenPart = tokenPart.slice(4);
    } else if (tokenPart.startsWith('TRK')) {
      tokenPart = tokenPart.slice(3);
    }
    
    if (!UUID_REGEX.test(tokenPart)) {
      shipment.trackingToken = `TRK-${randomUUID()}`;
      await shipment.save();
      updatedCount++;
    }
  }
  
  console.log(`Migration complete. Updated ${updatedCount} tracking tokens.`);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
