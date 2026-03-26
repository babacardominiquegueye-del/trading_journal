const router = require("express").Router();
const { getTrades, createTrade, updateTrade, deleteTrade, getStats } = require("../controllers/trades");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/stats", getStats);
router.get("/", getTrades);
router.post("/", createTrade);
router.put("/:id", updateTrade);
router.delete("/:id", deleteTrade);

module.exports = router;
