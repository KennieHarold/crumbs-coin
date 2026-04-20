export type Role = "admin" | "cashier" | "customer";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  branchId?: string;
  points: number;
  phone?: string;
  createdAt: string;
};

export type Branch = {
  id: string;
  name: string;
  address: string;
  createdAt: string;
};

export type BillItem = {
  name: string;
  price: number;
  qty: number;
};

export type BillStatus = "open" | "paid" | "void";

export type Bill = {
  id: string;
  code: string;
  branchId: string;
  cashierId: string;
  customerId?: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  total: number;
  pointsEarned: number;
  status: BillStatus;
  claimedAt?: string;
  createdAt: string;
};

export type PointsTxn = {
  id: string;
  userId: string;
  billId?: string;
  type: "earn" | "redeem" | "adjust";
  amount: number;
  note?: string;
  createdAt: string;
};

export type DB = {
  users: User[];
  branches: Branch[];
  bills: Bill[];
  txns: PointsTxn[];
};
