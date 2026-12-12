const dns = require('dns');
const mongoose = require('mongoose');

// Some networks block SRV DNS lookups needed by mongodb+srv:// URIs.
// Using public DNS servers avoids that.
dns.setServers(['8.8.8.8', '1.1.1.1']);

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;