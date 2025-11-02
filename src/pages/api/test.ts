const express = require("express");
const multer = require("multer");
const app = express();

// Configure multer (no storage if you only care about fields, not files)
const upload = multer();

// Webhook endpoint
app.post("/your-webhook-endpoint", upload.none(), (req, res) => {
    const rawRequest = req.body.rawRequest;
    let parsedRawRequest = {};
  
    try {
      parsedRawRequest = JSON.parse(rawRequest);
      const name = `${parsedRawRequest.q5_name.first} ${parsedRawRequest.q5_name.last}`;
      const email = parsedRawRequest.q4_email;
  
      console.log("Name:", name);
      console.log("Email:", email);
  
      res.status(200).send({
        success: true,
        data: {
          name,
          email,
          formID: req.body.formID,
          formTitle: req.body.formTitle,
        },
      });
    } catch (error) {
      console.error("Error parsing rawRequest:", error);
      res.status(400).send({ success: false, error: "Invalid rawRequest data" });
    }
});
  

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
