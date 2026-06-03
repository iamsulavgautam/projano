import * as Joi from 'joi';

/**
 * Typed configuration factory consumed by @nestjs/config.
 * Returns a strongly-typed object from process.env after Joi validation.
 */
export const configuration = () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  admin: {
    bootstrapSecret: process.env.ADMIN_BOOTSTRAP_SECRET,
  },
  client: {
    tokenSalt: process.env.CLIENT_TOKEN_SALT,
  },
  bank: {
    qrImageUrl: process.env.BANK_QR_URL ?? '/bank-qr.svg',
    accountName: process.env.BANK_ACCOUNT_NAME ?? 'Projano',
    accountDetails: process.env.BANK_ACCOUNT_DETAILS ?? '',
  },
});

/**
 * Joi validation schema — the application will throw on startup if any
 * required variable is absent or fails type validation. Fail-fast beats
 * a runtime error deep in a request handler.
 */
export const validationSchema = Joi.object({
  PORT: Joi.number().default(3001),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  DATABASE_URL: Joi.string().uri().required(),

  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),

  ADMIN_BOOTSTRAP_SECRET: Joi.string().optional().allow(''),
  CLIENT_TOKEN_SALT: Joi.string().optional().allow(''),
  BANK_QR_URL: Joi.string().optional().allow(''),
  BANK_ACCOUNT_NAME: Joi.string().optional().allow(''),
  BANK_ACCOUNT_DETAILS: Joi.string().optional().allow(''),
});

export type AppConfig = ReturnType<typeof configuration>;
