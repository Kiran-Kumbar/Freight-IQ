// ─────────────────────────────────────────────────────────────
// Shipment Status
// ─────────────────────────────────────────────────────────────
export enum ShipmentStatus {
  PENDING_ASSIGNMENT = 'PENDING_ASSIGNMENT',
  ASSIGNED           = 'ASSIGNED',
  ACCEPTED           = 'ACCEPTED',
  AT_PICKUP          = 'AT_PICKUP',
  LOADED             = 'LOADED',
  IN_TRANSIT         = 'IN_TRANSIT',
  AT_DESTINATION     = 'AT_DESTINATION',
  DELIVERED          = 'DELIVERED',
  INVOICED           = 'INVOICED',
  PAID               = 'PAID',
}

export const SHIPMENT_STATUS_META: Record<
  ShipmentStatus,
  { label: string; color: 'default' | 'info' | 'warning' | 'success' | 'danger' }
> = {
  [ShipmentStatus.PENDING_ASSIGNMENT]: { label: 'Pending Assignment', color: 'default'  },
  [ShipmentStatus.ASSIGNED]:           { label: 'Assigned',           color: 'info'     },
  [ShipmentStatus.ACCEPTED]:           { label: 'Accepted',           color: 'info'     },
  [ShipmentStatus.AT_PICKUP]:          { label: 'At Pickup',          color: 'warning'  },
  [ShipmentStatus.LOADED]:             { label: 'Loaded',             color: 'warning'  },
  [ShipmentStatus.IN_TRANSIT]:         { label: 'In Transit',         color: 'info'     },
  [ShipmentStatus.AT_DESTINATION]:     { label: 'At Destination',     color: 'warning'  },
  [ShipmentStatus.DELIVERED]:          { label: 'Delivered',          color: 'success'  },
  [ShipmentStatus.INVOICED]:           { label: 'Invoiced',           color: 'success'  },
  [ShipmentStatus.PAID]:               { label: 'Paid',               color: 'success'  },
};

// ─────────────────────────────────────────────────────────────
// User roles (mirrors backend UserRole enum)
// ─────────────────────────────────────────────────────────────
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN       = 'ADMIN',
  DISPATCHER  = 'DISPATCHER',
  DRIVER      = 'DRIVER',
  CUSTOMER    = 'CUSTOMER',
}

// ─────────────────────────────────────────────────────────────
// Vehicle types
// ─────────────────────────────────────────────────────────────
export enum VehicleType {
  MINI_TRUCK     = 'MINI_TRUCK',
  PICKUP         = 'PICKUP',
  CLOSED_BODY    = 'CLOSED_BODY',
  OPEN_BODY      = 'OPEN_BODY',
  FLATBED        = 'FLATBED',
  CONTAINER_20FT = 'CONTAINER_20FT',
  CONTAINER_40FT = 'CONTAINER_40FT',
  TANKER         = 'TANKER',
  REFRIGERATOR   = 'REFRIGERATOR',
  TIPPER         = 'TIPPER',
}

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  [VehicleType.MINI_TRUCK]:     'Mini Truck',
  [VehicleType.PICKUP]:         'Pickup',
  [VehicleType.CLOSED_BODY]:    'Closed Body',
  [VehicleType.OPEN_BODY]:      'Open Body',
  [VehicleType.FLATBED]:        'Flatbed',
  [VehicleType.CONTAINER_20FT]: 'Container 20ft',
  [VehicleType.CONTAINER_40FT]: 'Container 40ft',
  [VehicleType.TANKER]:         'Tanker',
  [VehicleType.REFRIGERATOR]:   'Refrigerator',
  [VehicleType.TIPPER]:         'Tipper',
};

// ─────────────────────────────────────────────────────────────
// Sidebar navigation items
// ─────────────────────────────────────────────────────────────
export interface NavItem {
  label:   string;
  href:    string;
  icon:    string;
  badge?:  number;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export const SIDEBAR_NAV_ITEMS: NavGroup[] = [
  {
    group: 'Operations',
    items: [
      { label: 'Dashboard',  href: '/dashboard',  icon: 'LayoutDashboard' },
      { label: 'Shipments',  href: '/shipments',  icon: 'Package' },
      { label: 'Live Map',   href: '/map',        icon: 'MapPin' },
      { label: 'Routes',     href: '/routes',     icon: 'Route' },
    ],
  },
  {
    group: 'Fleet',
    items: [
      { label: 'Vehicles',   href: '/vehicles',   icon: 'Truck' },
      { label: 'Drivers',    href: '/drivers',    icon: 'Users' },
    ],
  },
  {
    group: 'Finance',
    items: [
      { label: 'Billing',    href: '/billing',    icon: 'ReceiptText' },
      { label: 'Analytics',  href: '/analytics',  icon: 'BarChart3' },
    ],
  },
  {
    group: 'Admin',
    items: [
      { label: 'Customers',  href: '/customers',  icon: 'Building2' },
      { label: 'Settings',   href: '/settings',   icon: 'Settings' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Pagination
// ─────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE  = 20;
export const PAGE_SIZE_OPTIONS  = [10, 20, 50, 100] as const;

// ─────────────────────────────────────────────────────────────
// Indian GST rates
// ─────────────────────────────────────────────────────────────
export const GST_RATES = [0, 5, 12, 18, 28] as const;
export type GstRate = (typeof GST_RATES)[number];
