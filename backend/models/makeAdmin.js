/**
 * makeAdmin.js — Run this once to promote a user to admin
 *
 * Usage:
 *   cd backend
 *   node makeAdmin.js your@email.com
 *
 * Example:
 *   node makeAdmin.js 128003133@sastra.ac.in
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const email = process.argv[2];

if (!email) {
  console.error("❌  Please provide an email address.");
  console.error("    Usage: node makeAdmin.js your@email.com");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    const user = await User.findOne({ email });

    if (!user) {
      console.error(`❌  No user found with email: ${email}`);
      console.log("    Make sure you have registered this account first.");
      process.exit(1);
    }

    user.role = "admin";
    await user.save();

    console.log(`✅  Success! "${user.name}" (${user.email}) is now an admin.`);
    console.log("    Log out and log back in to see the Admin button.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌  Database connection failed:", err.message);
    process.exit(1);
  });