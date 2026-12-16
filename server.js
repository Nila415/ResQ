// Run: npm install express twilio cors
// Then: node server.js
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let sosList = [];

app.post('/sos', (req, res) => {
  console.log("SOS Received:", req.body);
  sosList.push(req.body);
  // SMS using Twilio - Put your own keys here for real SMS
  // const client = require('twilio')('YOUR_SID','YOUR_TOKEN');
  // client.messages.create({body:`SOS ${req.body.type} at ${req.body.location}`, from:'+1YOUR_NUMBER', to:'+919999999999'});
  res.json({status: "SOS Saved", total: sosList.length});
});

app.get('/sos', (req, res) => res.json(sosList));
app.listen(3000, ()=> console.log("Backend running on 3000"));