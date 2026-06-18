import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

const generateTestDataSchema = z.object({
  type: z.enum(['personal', 'contact', 'identity', 'banking', 'business', 'random']),
  count: z.number().min(1).max(1000).default(10),
  format: z.enum(['json', 'csv', 'sql']).default('json'),
});

type DataType = 'personal' | 'contact' | 'identity' | 'banking' | 'business' | 'random';

// Generate realistic test data
const generateData = (type: DataType, count: number) => {
  const data: Record<string, unknown>[] = [];
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'William', 'Jennifer'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego'];
  const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA', 'TX', 'CA'];
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const cityIndex = Math.floor(Math.random() * cities.length);

    switch (type) {
      case 'personal':
        data.push({
          id: i + 1,
          firstName,
          lastName,
          fullName: `${firstName} ${lastName}`,
          dateOfBirth: `19${Math.floor(Math.random() * 80 + 20)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          age: Math.floor(Math.random() * 50) + 18,
          gender: Math.random() > 0.5 ? 'Male' : 'Female',
        });
        break;

      case 'contact':
        data.push({
          id: i + 1,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
          phone: `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
          address: `${Math.floor(Math.random() * 9999) + 1} ${['Main', 'Oak', 'Pine', 'Maple', 'Cedar'][Math.floor(Math.random() * 5)]} Street`,
          city: cities[cityIndex],
          state: states[cityIndex],
          zipCode: String(Math.floor(Math.random() * 90000) + 10000),
        });
        break;

      case 'identity':
        data.push({
          id: i + 1,
          pan: `${firstName.slice(0, 3).toUpperCase()}${String(Math.random()).slice(2, 5)}${lastName.slice(0, 2).toUpperCase()}${Math.floor(Math.random() * 10)}`,
          passport: `A${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
          aadhaar: `${String(Math.floor(Math.random() * 9000) + 1000)} ${String(Math.floor(Math.random() * 9000) + 1000)} ${String(Math.floor(Math.random() * 9000) + 1000)}`,
          ssn: `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 90) + 10}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        });
        break;

      case 'banking':
        data.push({
          id: i + 1,
          accountNumber: `ACC${String(Math.floor(Math.random() * 900000000) + 100000000)}`,
          ifsc: `${states[cityIndex]}B${String(Math.floor(Math.random() * 9000) + 1000)}`,
          cardNumber: `4${String(Math.floor(Math.random() * 900000000000000) + 100000000000000).slice(0, 15)}`,
          upiId: `${firstName.toLowerCase()}${lastName.toLowerCase()}@upi`,
          balance: (Math.random() * 100000).toFixed(2),
        });
        break;

      case 'business':
        data.push({
          id: i + 1,
          companyName: `${['Tech', 'Global', 'Digital', 'Smart', 'Prime'][Math.floor(Math.random() * 5)]} ${['Solutions', 'Systems', 'Corp', 'Industries', 'Services'][Math.floor(Math.random() * 5)]} Inc.`,
          gstin: `${states[cityIndex]}${Math.floor(Math.random() * 90) + 10}${firstName.slice(0, 3).toUpperCase()}${Math.floor(Math.random() * 90) + 10}Z${String(Math.random()).slice(2, 5)}${Math.floor(Math.random() * 9000) + 1000}`,
          cin: `U${String(Math.random()).slice(2, 5)}${states[cityIndex]}${String(Math.random()).slice(2, 5)}L${String(Math.random()).slice(2, 5)}${Math.floor(Math.random() * 90000) + 10000}`,
          website: `www.${firstName.toLowerCase()}${lastName.toLowerCase()}.com`,
        });
        break;

      case 'random':
        data.push({
          id: i + 1,
          uuid: `uuid-${i}-${Date.now()}`,
          timestamp: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
          lorem: `${['Lorem', 'ipsum', 'dolor', 'sit', 'amet'][Math.floor(Math.random() * 5)]} ${['consectetur', 'adipiscing', 'elit'][Math.floor(Math.random() * 3)]}`,
          number: Math.floor(Math.random() * 10000),
          boolean: Math.random() > 0.5,
          hex: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
        });
        break;
    }
  }

  return data;
};

// Generate test data
/**
 * @swagger
 * /api/test-data/generate:
 *   post:
 *     summary: Generate test data
 *     tags: [Test Data]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [personal, contact, identity, banking, business, random]
 *               count:
 *                 type: integer
 *                 default: 10
 *               format:
 *                 type: string
 *                 enum: [json, csv, sql]
 *                 default: json
 *     responses:
 *       200:
 *         description: Generated test data
 */
router.post('/generate', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { type, count, format } = generateTestDataSchema.parse(req.body);

    const data = generateData(type, count);

    // Save to database if requested
    await prisma.testData.create({
      data: {
        name: `${type} test data`,
        type,
        data: JSON.stringify(data),
        userId: req.userId!,
      },
    });

    // Format output
    let output: string;
    switch (format) {
      case 'csv':
        if (data.length > 0) {
          const headers = Object.keys(data[0]).join(',');
          const rows = data.map(row => Object.values(row).join(',')).join('\n');
          output = `${headers}\n${rows}`;
        } else {
          output = '';
        }
        break;
      case 'sql':
        if (data.length > 0) {
          const tableName = `test_${type}_data`;
          const columns = Object.keys(data[0]).join(', ');
          const values = data.map(row => `('${Object.values(row).join("', '")}')`).join(',\n');
          output = `INSERT INTO ${tableName} (${columns}) VALUES\n${values};`;
        } else {
          output = '';
        }
        break;
      default:
        output = JSON.stringify(data, null, 2);
    }

    res.json({
      data: output,
      metadata: {
        type,
        count,
        format,
        columns: data.length > 0 ? Object.keys(data[0]) : [],
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
    } else {
      throw error;
    }
  }
});

// Get saved test data
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const testData = await prisma.testData.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({
    testData: testData.map(td => ({
      ...td,
      data: JSON.parse(td.data),
    })),
  });
});

// Delete test data
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const testData = await prisma.testData.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });

  if (!testData) {
    throw new AppError('Test data not found', 404);
  }

  await prisma.testData.delete({
    where: { id: req.params.id },
  });

  res.json({ message: 'Test data deleted successfully' });
});

export default router;
