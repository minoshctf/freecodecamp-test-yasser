const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  symbol: String,
  likes: Number,
  ips: [String]
});

module.exports = mongoose.model('Stock', stockSchema);
