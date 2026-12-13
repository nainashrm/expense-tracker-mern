const dns = require('dns');
const mongoose = require('mongoose');

// Some networks block the SRV DNS lookups used by mongodb+srv:// URIs.
// If connecting fails with "querySrv ECONNREFUSED", set DNS_SERVERS=8.8.8.8,1.1.1.1
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));
}

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;