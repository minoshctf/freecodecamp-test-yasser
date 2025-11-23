'use strict';

const express = require('express');
const router = express.Router();
const axios = require('axios');
const Stock = require('../models/Stock');
const crypto = require('crypto');

function hashIp(ip) {
  return crypto.createHash('sha256').update(ip).digest('hex');
}

async function getPrice(symbol) {
  const url = `https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/${symbol}/quote`;
  const r = await axios.get(url);
  return r.data.latestPrice;
}

router.get('/', async (req, res) => {
  try {
    let { stock, like } = req.query;
    const ip = hashIp(req.ip);

    if (!Array.isArray(stock)) stock = [stock];

    const out = [];

    for (let sym of stock) {
      let s = sym.toUpperCase();
      let doc = await Stock.findOne({ symbol: s });

      if (!doc) doc = new Stock({ symbol: s, likes: 0, ips: [] });

      if (like === 'true' && !doc.ips.includes(ip)) {
        doc.ips.push(ip);
        doc.likes++;
        await doc.save();
      }

      const price = await getPrice(s);

      out.push({ stock: s, price, likes: doc.likes });
    }

    if (out.length === 1) {
      return res.json({ stockData: out[0] });
    }

    const rel = [
      {
        stock: out[0].stock,
        price: out[0].price,
        rel_likes: out[0].likes - out[1].likes
      },
      {
        stock: out[1].stock,
        price: out[1].price,
        rel_likes: out[1].likes - out[0].likes
      }
    ];

    res.json({ stockData: rel });

  } catch (err) {
    res.json({ error: err.message });
  }
});

module.exports = router;
