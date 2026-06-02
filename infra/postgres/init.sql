-- Runs once on the very first database initialisation.
-- Prisma migrations handle all schema changes after this point.

-- Enable uuid-ossp so we can call uuid_generate_v4() in raw SQL if ever needed.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for gen_random_bytes() — useful for token generation auditing.
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
