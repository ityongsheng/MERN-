const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Queue } = require('bullmq');
require('dotenv').config();

const app = express();
const JWT_SECRET = 'your_secret_key_123';

// --- 中间件 ---
app.use(cors());
app.use(express.json());

const analysisQueue = new Queue('analysis-queue', {
    connection: { host: '127.0.0.1', port: 6379 }
});

// --- 数据库连接 ---
mongoose.connect('mongodb://localhost:27017/consumption_db');

// --- 模型 ---
const User = require('./User');
const AuditLog = require('./AuditLog');

const TransactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, default: '其他' },
    date: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', TransactionSchema);

// --- 鉴权中间件 ---
const auth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: '请先登录' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (e) { res.status(401).json({ error: 'Token失效' }); }
};

// --- 审计日志助手 ---
const recordAuditLog = async (userId, action, details = {}, req) => {
    try {
        const user = await User.findById(userId);
        await AuditLog.create({
            userId,
            username: user ? user.username : 'Unknown',
            action,
            details,
            ip: req.ip
        });
    } catch (e) { console.error('AuditLog Error:', e); }
};

// --- 路由：身份验证 ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ username, password: hashedPassword });
        await user.save();
        res.status(201).json({ message: '注册成功' });
    } catch (e) { res.status(500).json({ error: '用户已存在' }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: '账号密码错误' });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    await recordAuditLog(user._id, 'LOGIN', { method: 'password' }, req);

    res.json({ token, username, monthlyBudget: user.monthlyBudget });
});

app.get('/api/user/settings', auth, async (req, res) => {
    const user = await User.findById(req.userId);
    res.json({ monthlyBudget: user.monthlyBudget || 0 });
});

app.post('/api/user/settings', auth, async (req, res) => {
    await User.findByIdAndUpdate(req.userId, { monthlyBudget: req.body.monthlyBudget });
    await recordAuditLog(req.userId, 'UPDATE_SETTINGS', { monthlyBudget: req.body.monthlyBudget }, req);
    res.json({ message: '设置已更新' });
});

// --- 路由：消费管理 ---
app.get('/api/transactions', auth, async (req, res) => {
    const list = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
    res.json(list);
});

app.post('/api/transactions', auth, async (req, res) => {
    try {
        const newDoc = new Transaction({ ...req.body, userId: req.userId });
        await newDoc.save();
        await analysisQueue.add('analyze-transaction', { userId: req.userId, amount: req.body.amount, title: req.body.title });
        await recordAuditLog(req.userId, 'CREATE_TRANSACTION', { title: req.body.title, amount: req.body.amount }, req);
        res.status(201).json(newDoc);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/transactions/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Transaction.findOneAndUpdate(
            { _id: id, userId: req.userId },
            req.body,
            { new: true }
        );
        if (!updated) return res.status(404).json({ error: '找不到该记录' });
        await recordAuditLog(req.userId, 'UPDATE_TRANSACTION', { id, ...req.body }, req);
        res.json(updated);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/transactions/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });
        if (!deleted) return res.status(404).json({ error: '找不到该记录' });
        await recordAuditLog(req.userId, 'DELETE_TRANSACTION', { id, title: deleted.title }, req);
        res.json({ message: '删除成功' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- 路由：审计日志 ---
app.get('/api/audit-logs', auth, async (req, res) => {
    const logs = await AuditLog.find({ userId: req.userId }).sort({ timestamp: -1 }).limit(50);
    res.json(logs);
});

// --- 路由：金融资讯 (Mock) ---
app.get('/api/news', auth, async (req, res) => {
    const mockNews = [
        { id: 1, title: '2025年个人财务规划指南', date: '2025-12-01', source: '财联社' },
        { id: 2, title: '智能记账应用如何改变你的消费习惯', date: '2025-12-15', source: '科技日报' },
        { id: 3, title: '全球通胀背景下的理性消费建议', date: '2025-12-28', source: '金融时报' }
    ];
    res.json(mockNews);
});

// --- 核心功能 1：获取最近 7 天趋势统计 ---
app.get('/api/stats/daily', auth, async (req, res) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const stats = await Transaction.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(req.userId), date: { $gte: sevenDaysAgo } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                total: { $sum: "$amount" }
            }
        },
        { $sort: { "_id": 1 } }
    ]);
    res.json(stats);
});

// --- 核心功能 2：导出 CSV 数据 ---
app.get('/api/transactions/export', auth, async (req, res) => {
    const list = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
    let csv = '日期,项目,金额,分类\n';
    list.forEach(item => {
        csv += `${item.date.toLocaleDateString()},${item.title},${item.amount},${item.category}\n`;
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.send('\uFEFF' + csv); // 添加 BOM 防止 Excel 打开乱码
});

app.listen(5001, () => console.log('🚀 Server running on 5001'));