import * as mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';

const MONGODB_URI = 'mongodb://localhost:27017/freightiq';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected!');

  const db = mongoose.connection.db;

  if (db) {
    console.log('Dropping existing database...');
    await db.dropDatabase();
  }

  // Define minimal schemas for seeding
  const UserSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String, unique: true },
    password: { type: String },
    role: { type: String },
    phone: { type: String },
    isActive: { type: Boolean, default: true },
  }, { timestamps: true });

  const CustomerSchema = new mongoose.Schema({
    name: { type: String },
    company: { type: String },
    email: { type: String, unique: true },
    phone: { type: String },
    address: { type: String },
  }, { timestamps: true });

  const TruckSchema = new mongoose.Schema({
    registrationNumber: { type: String, unique: true },
    model: { type: String },
    capacity: { type: Number },
    status: { type: String },
    currentLocation: {
      lat: Number,
      lng: Number,
      address: String,
      updatedAt: Date
    },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    insuranceExpiry: { type: Date },
  }, { timestamps: true });

  const DriverSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    licenseNumber: { type: String },
    experience: { type: Number },
    status: { type: String },
    tripsCompleted: { type: Number, default: 0 },
    rating: { type: Number, default: 5 },
    licenseExpiry: { type: Date },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
  }, { timestamps: true });

  const ShipmentSchema = new mongoose.Schema({
    shipmentNumber: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    origin: { address: String, city: String, lat: Number, lng: Number },
    destination: { address: String, city: String, lat: Number, lng: Number },
    cargo: { description: String, weight: Number },
    status: { type: String },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    freightRate: { type: Number },
    timeline: [{ status: String, timestamp: Date, note: String, location: String }],
    trackingToken: { type: String, unique: true },
  }, { timestamps: true });

  const InvoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, unique: true },
    shipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    items: [{ description: String, quantity: Number, unitPrice: Number, amount: Number }],
    subtotal: { type: Number },
    gstRate: { type: Number },
    gstAmount: { type: Number },
    total: { type: Number },
    status: { type: String },
    dueDate: { type: Date },
  }, { timestamps: true });

  const User = mongoose.models.User || mongoose.model('User', UserSchema);
  const Customer = mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
  const Truck = mongoose.models.Truck || mongoose.model('Truck', TruckSchema);
  const Driver = mongoose.models.Driver || mongoose.model('Driver', DriverSchema);
  const Shipment = mongoose.models.Shipment || mongoose.model('Shipment', ShipmentSchema);
  const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', InvoiceSchema);

  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  // 1. Create Admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@freightiq.com',
    password: hashedPassword,
    role: 'ADMIN',
    phone: '9876543210'
  });

  // 2. Create Drivers (Users + Driver Profiles)
  const driverUsers = await User.insertMany([
    { name: 'Raju Sharma', email: 'raju@freightiq.com', password: hashedPassword, role: 'DRIVER', phone: '9000000001' },
    { name: 'Abdul Khan', email: 'abdul@freightiq.com', password: hashedPassword, role: 'DRIVER', phone: '9000000002' },
  ]);

  const drivers = await Driver.insertMany([
    { user: driverUsers[0]._id, licenseNumber: 'DL-14201', experience: 5, status: 'AVAILABLE', tripsCompleted: 45, rating: 4.8 },
    { user: driverUsers[1]._id, licenseNumber: 'MH-99021', experience: 8, status: 'AVAILABLE', tripsCompleted: 120, rating: 4.9 },
  ]);

  // 3. Create Trucks
  const trucks = await Truck.insertMany([
    { registrationNumber: 'MH-12-AB-1234', model: 'Tata LPT 1109', capacity: 7, status: 'AVAILABLE', currentLocation: { lat: 18.5204, lng: 73.8567, address: 'Pune' } },
    { registrationNumber: 'KA-01-CD-5678', model: 'Ashok Leyland Ecomet', capacity: 10, status: 'AVAILABLE', currentLocation: { lat: 12.9716, lng: 77.5946, address: 'Bangalore' } },
  ]);

  // 4. Create Customers
  const customers = await Customer.insertMany([
    { name: 'Suresh Patil', company: 'Patil Logistics', email: 'suresh@patil.com', phone: '8000000001', address: 'Mumbai' },
    { name: 'Vikram Singh', company: 'Singh Enterprises', email: 'vikram@singh.com', phone: '8000000002', address: 'Delhi' },
  ]);

  // 5. Create Shipments
  const shipment1 = await Shipment.create({
    shipmentNumber: 'SHP-DEMO-1',
    customer: customers[0]._id,
    origin: { address: 'Andheri', city: 'Mumbai', lat: 19.1136, lng: 72.8697 },
    destination: { address: 'Koramangala', city: 'Bangalore', lat: 12.9352, lng: 77.6245 },
    cargo: { description: 'Electronics', weight: 2000 },
    status: 'IN_TRANSIT',
    assignedTruck: trucks[0]._id,
    assignedDriver: drivers[0]._id,
    freightRate: 45000,
    trackingToken: 'TRK-DEMO-1',
    timeline: [
      { status: 'PENDING_ASSIGNMENT', timestamp: new Date(Date.now() - 86400000 * 2), note: 'Shipment created' },
      { status: 'ASSIGNED', timestamp: new Date(Date.now() - 86400000), note: 'Driver assigned' },
      { status: 'IN_TRANSIT', timestamp: new Date(), note: 'On the way', location: 'Pune' },
    ]
  });

  const shipment2 = await Shipment.create({
    shipmentNumber: 'SHP-DEMO-2',
    customer: customers[1]._id,
    origin: { address: 'Okhla', city: 'Delhi', lat: 28.5355, lng: 77.2710 },
    destination: { address: 'Bandra', city: 'Mumbai', lat: 19.0596, lng: 72.8295 },
    cargo: { description: 'Garments', weight: 1500 },
    status: 'DELIVERED',
    assignedTruck: trucks[1]._id,
    assignedDriver: drivers[1]._id,
    freightRate: 35000,
    trackingToken: 'TRK-DEMO-2',
    timeline: [
      { status: 'PENDING_ASSIGNMENT', timestamp: new Date(Date.now() - 86400000 * 4), note: 'Shipment created' },
      { status: 'ASSIGNED', timestamp: new Date(Date.now() - 86400000 * 3), note: 'Driver assigned' },
      { status: 'IN_TRANSIT', timestamp: new Date(Date.now() - 86400000 * 2), note: 'On the way' },
      { status: 'DELIVERED', timestamp: new Date(Date.now() - 86400000), note: 'Delivered successfully' },
    ]
  });

  // 6. Create Invoices
  await Invoice.create({
    invoiceNumber: 'INV-DEMO-1',
    shipment: shipment1._id,
    customer: customers[0]._id,
    items: [{ description: 'Freight Charges (Mumbai to Bangalore)', quantity: 1, unitPrice: 45000, amount: 45000 }],
    subtotal: 45000,
    gstRate: 18,
    gstAmount: 8100,
    total: 53100,
    status: 'PENDING',
    dueDate: new Date(Date.now() + 15 * 86400000)
  });

  await Invoice.create({
    invoiceNumber: 'INV-DEMO-2',
    shipment: shipment2._id,
    customer: customers[1]._id,
    items: [{ description: 'Freight Charges (Delhi to Mumbai)', quantity: 1, unitPrice: 35000, amount: 35000 }],
    subtotal: 35000,
    gstRate: 18,
    gstAmount: 6300,
    total: 41300,
    status: 'PAID',
    dueDate: new Date(Date.now() + 15 * 86400000)
  });

  // Also update Trucks to IN_USE for active shipment
  await Truck.findByIdAndUpdate(trucks[0]._id, { status: 'IN_USE', assignedDriver: drivers[0]._id });
  await Driver.findByIdAndUpdate(drivers[0]._id, { status: 'ON_TRIP', assignedTruck: trucks[0]._id });

  console.log('Seeding completed successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
