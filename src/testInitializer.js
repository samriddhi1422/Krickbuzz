import dotenv from "dotenv";

dotenv.config();

import connectDB from "./config/db.js";
import initializeDemoMatch from "./services/matchInitializerService.js";

const test = async () => {
  try {
    await connectDB();

    const match = await initializeDemoMatch();

    console.log("Initialized match:", match);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

test();