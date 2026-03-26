const Trade = require("../models/Trade");

function calcPnl(direction, entry, exit) {
  return direction === "LONG" ? exit - entry : entry - exit;
}

function calcRR(entry, exit, stopLoss) {
  if (!stopLoss) return null;
  const risk = Math.abs(entry - stopLoss);
  const reward = Math.abs(exit - entry);
  return risk > 0 ? parseFloat((reward / risk).toFixed(2)) : null;
}

async function getTrades(req, res) {
  const { pair, direction, page = 1, limit = 20 } = req.query;
  const filter = { userId: req.userId };
  if (pair) filter.pair = { $regex: pair.toUpperCase(), $options: "i" };
  if (direction) filter.direction = direction.toUpperCase();

  try {
    const [trades, total] = await Promise.all([
      Trade.find(filter)
        .sort({ tradeDate: -1 })
        .skip((page - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Trade.countDocuments(filter),
    ]);
    res.json({ trades, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch trades" });
  }
}

async function createTrade(req, res) {
  const { pair, direction, entryPrice, exitPrice, stopLoss, notes, tradeDate } = req.body;
  if (!pair || !direction || entryPrice == null || exitPrice == null || !tradeDate)
    return res.status(400).json({ error: "Missing required fields" });

  const entry = parseFloat(entryPrice);
  const exit = parseFloat(exitPrice);
  const dir = direction.toUpperCase();

  try {
    const trade = await Trade.create({
      userId: req.userId,
      pair: pair.toUpperCase(),
      direction: dir,
      entryPrice: entry,
      exitPrice: exit,
      stopLoss: stopLoss ? parseFloat(stopLoss) : null,
      pnl: parseFloat(calcPnl(dir, entry, exit).toFixed(4)),
      riskReward: calcRR(entry, exit, stopLoss ? parseFloat(stopLoss) : null),
      notes: notes || "",
      tradeDate: new Date(tradeDate),
    });
    res.status(201).json(trade);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create trade" });
  }
}

async function updateTrade(req, res) {
  const { id } = req.params;
  const { pair, direction, entryPrice, exitPrice, stopLoss, notes, tradeDate } = req.body;

  try {
    const existing = await Trade.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ error: "Trade not found" });

    const entry = parseFloat(entryPrice ?? existing.entryPrice);
    const exit = parseFloat(exitPrice ?? existing.exitPrice);
    const dir = (direction ?? existing.direction).toUpperCase();
    const sl = stopLoss != null ? parseFloat(stopLoss) : existing.stopLoss;

    const updated = await Trade.findByIdAndUpdate(
      id,
      {
        pair: pair ? pair.toUpperCase() : existing.pair,
        direction: dir,
        entryPrice: entry,
        exitPrice: exit,
        stopLoss: sl,
        pnl: parseFloat(calcPnl(dir, entry, exit).toFixed(4)),
        riskReward: calcRR(entry, exit, sl),
        notes: notes !== undefined ? notes : existing.notes,
        tradeDate: tradeDate ? new Date(tradeDate) : existing.tradeDate,
      },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update trade" });
  }
}

async function deleteTrade(req, res) {
  const { id } = req.params;
  try {
    const trade = await Trade.findOneAndDelete({ _id: id, userId: req.userId });
    if (!trade) return res.status(404).json({ error: "Trade not found" });
    res.json({ message: "Trade deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete trade" });
  }
}

async function getStats(req, res) {
  try {
    const trades = await Trade.find({ userId: req.userId }).sort({ tradeDate: 1 }).lean();

    if (trades.length === 0) {
      return res.json({
        totalTrades: 0, winRate: 0, totalPnl: 0, wins: 0, losses: 0,
        avgRR: null, bestTrade: null, worstTrade: null,
        pairs: [], cumulativePnl: [], monthlyPnl: [],
      });
    }

    const totalTrades = trades.length;
    const wins = trades.filter((t) => t.pnl > 0).length;
    const losses = trades.filter((t) => t.pnl < 0).length;
    const winRate = parseFloat(((wins / totalTrades) * 100).toFixed(1));
    const totalPnl = parseFloat(trades.reduce((s, t) => s + t.pnl, 0).toFixed(2));

    const rrTrades = trades.filter((t) => t.riskReward != null);
    const avgRR = rrTrades.length > 0
      ? parseFloat((rrTrades.reduce((s, t) => s + t.riskReward, 0) / rrTrades.length).toFixed(2))
      : null;

    const bestTrade = trades.reduce((b, t) => (!b || t.pnl > b.pnl ? t : b), null);
    const worstTrade = trades.reduce((w, t) => (!w || t.pnl < w.pnl ? t : w), null);

    // Pairs stats using Mongoose aggregation
    const pairsAgg = await Trade.aggregate([
      { $match: { userId: require("mongoose").Types.ObjectId.createFromHexString(req.userId) } },
      {
        $group: {
          _id: "$pair",
          trades: { $sum: 1 },
          wins: { $sum: { $cond: [{ $gt: ["$pnl", 0] }, 1, 0] } },
          pnl: { $sum: "$pnl" },
        },
      },
      { $sort: { trades: -1 } },
    ]);

    const pairs = pairsAgg.map((p) => ({
      pair: p._id,
      trades: p.trades,
      wins: p.wins,
      pnl: parseFloat(p.pnl.toFixed(2)),
      winRate: parseFloat(((p.wins / p.trades) * 100).toFixed(1)),
      avgPnl: parseFloat((p.pnl / p.trades).toFixed(2)),
    }));

    // Cumulative P&L
    let cumulative = 0;
    const cumulativePnl = trades.map((t) => {
      cumulative += t.pnl;
      return {
        date: new Date(t.tradeDate).toISOString().split("T")[0],
        pnl: parseFloat(cumulative.toFixed(2)),
      };
    });

    // Monthly P&L
    const monthMap = {};
    for (const t of trades) {
      const month = new Date(t.tradeDate).toISOString().slice(0, 7);
      if (!monthMap[month]) monthMap[month] = 0;
      monthMap[month] += t.pnl;
    }
    const monthlyPnl = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, pnl]) => ({ month, pnl: parseFloat(pnl.toFixed(2)) }));

    res.json({
      totalTrades, winRate, totalPnl, wins, losses,
      avgRR, bestTrade, worstTrade,
      pairs, cumulativePnl, monthlyPnl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
}

module.exports = { getTrades, createTrade, updateTrade, deleteTrade, getStats };
