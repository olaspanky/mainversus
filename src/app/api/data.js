// pages/api/example.js

import nc from "next-connect";
import cors from "cors";

const handler = nc()
  // use connect based middleware
  .use(cors())
  .post(async (req, res) => {
    const response = await fetch("https://versusapi-2.onrender.com/api/users", config);
    res.json(response);
  });

export default handler;