import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import multer from 'multer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Confined server storage directories for received project enquiries
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_DIR = path.resolve(DATA_DIR, 'enquiries');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

// Strict allowlists for uploaded garden photos and project documents
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB per file

const ALLOWED_PROJECT_TYPES = new Set([
  'Patio and paving',
  'Fencing',
  'Natural turfing',
  'Artificial turf',
  'Decking',
  'Planting',
  'Garden refurbishment',
  'Multiple landscaping services',
  'Other',
]);

// Simple in-memory rate limiter (max 10 enquiries per 15 mins per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, {count: number; resetAt: number}>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Verify file header magic bytes to prevent disguised executable/HTML uploads
function matchesMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  if (mime === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mime === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

// SSRF guard for optional ENQUIRY_WEBHOOK_URL forwarding
function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host === '169.254.169.254' ||
      host === 'metadata.google.internal'
    ) {
      return false;
    }
    if (net.isIP(host)) {
      if (
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        host === '::1' ||
        host.startsWith('fc') ||
        host.startsWith('fd') ||
        host.startsWith('fe80')
      ) {
        return false;
      }
      const parts = host.split('.').map(Number);
      if (parts.length === 4 && parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_FILES,
    fileSize: MAX_FILE_SIZE_BYTES,
    fields: 30,
    fieldSize: 20_000,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      cb(
        new Error(
          'Only JPG, PNG, WebP photographs and PDF documents are accepted.',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

async function ensureStorageDirs(): Promise<void> {
  await fs.mkdir(ENQUIRIES_DIR, {recursive: true});
  await fs.mkdir(UPLOADS_DIR, {recursive: true});
}

async function createServer() {
  await ensureStorageDirs();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.post(
    '/api/enquiries',
    (req: Request, res: Response, next: NextFunction) => {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkRateLimit(clientIp)) {
        res.status(429).json({
          error:
            'Too many enquiry requests from this connection. Please wait a few minutes or call +44 7961 710313.',
        });
        return;
      }

      upload.array('attachments', MAX_FILES)(req, res, (err: unknown) => {
        if (err) {
          const message =
            err instanceof multer.MulterError
              ? err.code === 'LIMIT_FILE_SIZE'
                ? 'Each uploaded file must be 8 MB or smaller.'
                : err.code === 'LIMIT_FILE_COUNT'
                  ? `You can attach up to ${MAX_FILES} files per enquiry.`
                  : 'File upload could not be processed.'
              : err instanceof Error
                ? err.message
                : 'File upload could not be processed.';
          res.status(400).json({error: message});
          return;
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      try {
        const body = req.body as Record<string, unknown>;

        // Honeypot spam protection
        const honeypot = cleanText(body.website, 200);
        if (honeypot.length > 0) {
          res.status(400).json({error: 'Submission could not be verified.'});
          return;
        }

        // Minimum human completion dwell time check (1.2s)
        const formStartedAt = Number(body.formStartedAt);
        if (Number.isFinite(formStartedAt) && Date.now() - formStartedAt < 1200) {
          res.status(400).json({
            error: 'Please review your project details before submitting.',
          });
          return;
        }

        const fullName = cleanText(body.fullName, 120);
        const email = cleanText(body.email, 160);
        const phone = cleanText(body.phone, 40);
        const postcode = cleanText(body.postcode, 16).toUpperCase();
        const projectType = cleanText(body.projectType, 80);
        const dimensions = cleanText(body.dimensions, 160);
        const currentSpace = cleanText(body.currentSpace, 1500);
        const desiredChanges = cleanText(body.desiredChanges, 2000);
        const preferredMaterials = cleanText(body.preferredMaterials, 300);
        const needsRemoval = cleanText(body.needsRemoval, 60);
        const gardenAccess = cleanText(body.gardenAccess, 120);
        const startTimeframe = cleanText(body.startTimeframe, 80);
        const budgetRange = cleanText(body.budgetRange, 80);
        const hasDrawings = cleanText(body.hasDrawings, 60);
        const materialsSelected = cleanText(body.materialsSelected, 60);

        const fieldErrors: Record<string, string> = {};
        if (fullName.length < 2) {
          fieldErrors.fullName = 'Please enter your full name.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          fieldErrors.email = 'Please enter a valid email address.';
        }
        if (phone.replace(/[^\d+]/g, '').length < 9) {
          fieldErrors.phone = 'Please enter a valid UK phone number.';
        }
        if (!/^[A-Z0-9\s]{4,10}$/.test(postcode)) {
          fieldErrors.postcode = 'Please enter your project postcode (e.g. TW18 3AW).';
        }
        if (!ALLOWED_PROJECT_TYPES.has(projectType)) {
          fieldErrors.projectType = 'Please choose the type of work you need.';
        }
        if (desiredChanges.length < 10) {
          fieldErrors.desiredChanges =
            'Please share a short summary of what you would like to change or install.';
        }

        if (Object.keys(fieldErrors).length > 0) {
          res.status(400).json({
            error: 'Please check the highlighted fields and try again.',
            fieldErrors,
          });
          return;
        }

        const files = (req.files as Express.Multer.File[] | undefined) || [];
        const referenceId = `LDN-${new Date().getFullYear()}-${crypto
          .randomBytes(3)
          .toString('hex')
          .toUpperCase()}`;

        const savedFiles: Array<{
          storedName: string;
          originalName: string;
          mimeType: string;
          sizeBytes: number;
        }> = [];

        for (const file of files) {
          if (!matchesMagicBytes(file.buffer, file.mimetype)) {
            res.status(400).json({
              error: `The file "${file.originalname}" does not match its declared format. Please upload genuine JPG, PNG, WebP, or PDF files.`,
            });
            return;
          }

          const ext = path.extname(file.originalname || '').toLowerCase();
          const safeStoredName = `${referenceId}-${crypto.randomUUID()}${ext}`;
          const targetPath = path.resolve(UPLOADS_DIR, safeStoredName);

          // Strict path confinement check
          if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
            res.status(400).json({error: 'Invalid attachment destination.'});
            return;
          }

          await fs.writeFile(targetPath, file.buffer);
          savedFiles.push({
            storedName: safeStoredName,
            originalName: cleanText(file.originalname, 180),
            mimeType: file.mimetype,
            sizeBytes: file.size,
          });
        }

        const record = {
          referenceId,
          submittedAt: new Date().toISOString(),
          contact: {fullName, email, phone, postcode},
          project: {
            projectType,
            dimensions,
            currentSpace,
            desiredChanges,
            preferredMaterials,
            needsRemoval,
            gardenAccess,
            startTimeframe,
          },
          optionalDetails: {
            budgetRange,
            hasDrawings,
            materialsSelected,
          },
          attachments: savedFiles,
        };

        const enquiryFilePath = path.resolve(ENQUIRIES_DIR, `${referenceId}.json`);
        if (!enquiryFilePath.startsWith(ENQUIRIES_DIR + path.sep)) {
          res.status(500).json({error: 'Unable to store enquiry record.'});
          return;
        }
        await fs.writeFile(enquiryFilePath, JSON.stringify(record, null, 2), 'utf8');

        // Optional webhook forwarding if configured securely in environment
        const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();
        let forwarded = false;
        if (webhookUrl && isSafeExternalHttpsUrl(webhookUrl)) {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 5000);
            const webhookRes = await fetch(webhookUrl, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify(record),
              signal: controller.signal,
            });
            clearTimeout(timer);
            forwarded = webhookRes.ok;
          } catch {
            // Enquiry is already safely saved on disk; do not fail user submission
          }
        }

        res.status(201).json({
          ok: true,
          referenceId,
          submittedAt: record.submittedAt,
          attachmentCount: savedFiles.length,
          forwarded,
          message:
            'Your project enquiry has been received by LDN Landscaping & Construction.',
        });
      } catch (err) {
        console.error('Enquiry submission error:', err);
        res.status(500).json({
          error:
            'We could not submit your enquiry right now. Please try again or contact us directly on +44 7961 710313.',
        });
      }
    },
  );

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        index: 'index.html',
      }),
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LDN Landscaping server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
