
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "./config/db.js";
import processDelivery from "./services/matchService.js";

const test = async () => {
  try {
    await connectDB();

    const delivery = {
      batterName: "Virat Kohli",
      bowlerName: "Pat Cummins",
      runs: 4,
      extras: 0,
      extraType: "none",
      wicket: false,
      dismissalType: null
    };

    const result = await processDelivery("demo", delivery);

    console.log("Delivery processed!");
    console.log("Ball:", result.ballData);
    console.log("Updated scoreboard:", result.updatedMatch);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

test();
