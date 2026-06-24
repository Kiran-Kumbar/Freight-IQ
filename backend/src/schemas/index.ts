// ── Schema barrel exports ─────────────────────────────────────

export { User,     UserSchema,     UserDocument,     UserRole        } from './user.schema';
export { Truck,    TruckSchema,    TruckDocument,    TruckStatus,
         GeoPoint                                                     } from './truck.schema';
export { Driver,   DriverSchema,   DriverDocument                     } from './driver.schema';
export { Customer, CustomerSchema, CustomerDocument                    } from './customer.schema';
export { Shipment, ShipmentSchema, ShipmentDocument, ShipmentStatus,
         ShipmentLocation, CargoDetails, TimelineEvent                } from './shipment.schema';
export { Invoice,  InvoiceSchema,  InvoiceDocument,  InvoiceStatus,
         InvoiceLineItem, PaymentMode                                  } from './invoice.schema';
