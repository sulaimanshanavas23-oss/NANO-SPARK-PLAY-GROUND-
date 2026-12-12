import bcrypt from "bcryptjs";

const password = process.env.ADMIN_PASSWORD ?? process.argv[2];

if (!password) {
  console.error(
    "Usage: ADMIN_PASSWORD='your-password' npm run hash:password\n" +
      "Or:    node scripts/hash-password.mjs 'your-password'",
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error("Choose an admin password with at least 8 characters.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
const escaped = hash.replace(/\$/g, "\\$");
console.log("Raw (use on Vercel / production):");
console.log(hash);
console.log("\nEscaped for .env.local (Next.js expands \"$\"):");
console.log(`NANO_ADMIN_PASSWORD_HASH=${escaped}`);
