import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/index.js';

describe('Library Management System API Integration Tests', () => {
  let authToken = '';

  it('GET /api/health should return status healthy', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });

  it('POST /api/auth/login should fail with invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@apexlibrary.com',
      password: 'WrongPassword999',
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('POST /api/auth/login should succeed with default seeded credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@apexlibrary.com',
      password: 'Admin@123456',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.admin.email).toBe('admin@apexlibrary.com');
    authToken = res.body.token;
  });

  it('GET /api/dashboard/metrics should return key dashboard counters', async () => {
    const res = await request(app)
      .get('/api/dashboard/metrics')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.students.total).toBeGreaterThanOrEqual(1);
    expect(res.body.seats.total).toBeGreaterThanOrEqual(1);
    expect(res.body.seats.shiftWise).toHaveLength(3); // 3 shifts
  });

  it('GET /api/seats/matrix should return seats with 3 independent shift states', async () => {
    const res = await request(app)
      .get('/api/seats/matrix')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.matrix.length).toBeGreaterThanOrEqual(1);

    const firstSeat = res.body.matrix[0];
    expect(firstSeat.shifts).toHaveLength(3);
    expect(firstSeat.shifts[0].statusColor).toBeDefined(); // GREEN or RED
  });

  it('GET /api/students should return seeded student directory', async () => {
    const res = await request(app)
      .get('/api/students')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.students.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/fees/invoices should return invoices list', async () => {
    const res = await request(app)
      .get('/api/fees/invoices')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.invoices.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/fees/plans should return 20 plans with categories, discounts, and totalPayable calculations', async () => {
    const res = await request(app)
      .get('/api/fees/plans')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.plans.length).toBeGreaterThanOrEqual(20);

    const shiftPlans = res.body.plans.filter((p: any) => p.category === 'SHIFT_BASED');
    const fullDayPlans = res.body.plans.filter((p: any) => p.category === 'FULL_DAY');
    expect(shiftPlans.length).toBeGreaterThanOrEqual(12); // Morning, Afternoon, Evening x 4 durations
    expect(fullDayPlans.length).toBeGreaterThanOrEqual(8); // Dedicated & Flexible x 4 durations

    const discountedPlan = res.body.plans.find((p: any) => p.hasDiscount || (p.originalPrice && p.originalPrice > p.price));
    expect(discountedPlan).toBeDefined();
    expect(discountedPlan.totalPayable).toBe(discountedPlan.price + (discountedPlan.admissionFee || 0));
  });

  it('GET /api/seats/matrix should return live occupancy stats including Full-Day Occupied', async () => {
    const res = await request(app)
      .get('/api/seats/matrix')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.stats).toBeDefined();
    expect(res.body.stats.totalSeats).toBeGreaterThanOrEqual(1);
    expect(res.body.stats.fullyAvailableSeats).toBeDefined();
    expect(res.body.stats.partiallyOccupiedSeats).toBeDefined();
    expect(res.body.stats.fullDayOccupiedSeats).toBeGreaterThanOrEqual(1); // Seat A-03 seeded
    expect(res.body.stats.totalOccupiedShiftSlots).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/auth/forgot-password should refuse simulation when SMTP is not configured', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({
      email: 'admin@apexlibrary.com',
    });
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('SMTP_NOT_CONFIGURED');
    expect(Array.isArray(res.body.missingConfig)).toBe(true);
  });

  it('POST /api/auth/verify-otp should reject invalid or missing OTP', async () => {
    const res = await request(app).post('/api/auth/verify-otp').send({
      email: 'admin@apexlibrary.com',
      otp: '123456',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

