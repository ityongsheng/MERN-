// server/worker.js
const { Worker } = require('bullmq');

console.log('👷 Worker 进程已启动，正在监听分析任务...');

// 创建 Worker 监听队列
const worker = new Worker('analysis-queue', async (job) => {
    if (job.name === 'analyze-transaction') {
        const { transactionId, amount, title } = job.data;

        console.log(`🔍 正在分析新消费: [${title}]，金额: ${amount}`);

        // 模拟耗时的复杂分析（如大数据统计、生成报表）
        await new Promise(resolve => setTimeout(resolve, 3000));

        // 这里可以写你的智能提醒逻辑
        if (amount > 1000) {
            console.log(`⚠️  警告：检测到大额消费！已更新风险画像。`);
        }

        console.log(`✅ 消费 ID ${transactionId} 分析完成！统计报表已更新。`);
    }
}, {
    connection: {
        host: '127.0.0.1',
        port: 6379
    }
});

worker.on('failed', (job, err) => {
    console.error(`❌ 任务 ${job.id} 处理失败: ${err.message}`);
});