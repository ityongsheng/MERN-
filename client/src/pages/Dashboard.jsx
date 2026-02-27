import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Space, Tag, List, Badge, Empty, Button } from 'antd';
import { TrophyOutlined, ArrowUpOutlined, NotificationOutlined, PlusOutlined, HistoryOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const Dashboard = ({ authAxios }) => {
    const [data, setData] = useState([]);
    const [dailyStats, setDailyStats] = useState([]);
    const [budget, setBudget] = useState(0);
    const [news, setNews] = useState([]);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const [resList, resDaily, resSettings, resNews] = await Promise.all([
                authAxios.get('/transactions'),
                authAxios.get('/stats/daily'),
                authAxios.get('/user/settings'),
                authAxios.get('/news')
            ]);
            setData(resList.data);
            setDailyStats(resDaily.data);
            setBudget(resSettings.data.monthlyBudget);
            setNews(resNews.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchData(); }, []);

    const totalSpending = data.reduce((sum, item) => {
        const itemDate = new Date(item.date);
        const now = new Date();
        if (itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear()) {
            return sum + item.amount;
        }
        return sum;
    }, 0);

    const budgetWarning = budget > 0 && totalSpending > budget;

    const getPieOption = () => {
        const stats = data.reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + item.amount;
            return acc;
        }, {});
        return {
            tooltip: { trigger: 'item', formatter: '{b}: ￥{c} ({d}%)' },
            legend: { bottom: 0 },
            series: [{
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
                label: { show: false },
                emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
                data: Object.keys(stats).map(k => ({ name: k, value: stats[k] }))
            }]
        };
    };

    const getLineOption = () => {
        return {
            tooltip: { trigger: 'axis' },
            grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
            xAxis: { type: 'category', boundaryGap: false, data: dailyStats.map(d => d._id) },
            yAxis: { type: 'value' },
            series: [{
                name: '支出',
                data: dailyStats.map(d => d.total),
                type: 'line',
                smooth: true,
                showSymbol: false,
                areaStyle: {
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#1677ff' }, { offset: 1, color: '#e6f4ff' }]
                    }
                },
                lineStyle: { width: 3 }
            }]
        };
    };

    return (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <Title level={2} style={{ margin: 0 }}>概览控制台</Title>
                    <Text type="secondary">欢迎回来，这是您本月的财务运行状况报告。</Text>
                </div>
                <Space>
                    <Button icon={<HistoryOutlined />} onClick={() => navigate('/transactions')}>历史记录</Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/transactions')}>记录一笔</Button>
                </Space>
            </div>

            <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} md={8}>
                    <Card bordered={false} className="dashboard-card">
                        <Statistic
                            title="本月累计支出"
                            value={totalSpending}
                            precision={2}
                            prefix="￥"
                            valueStyle={{ color: budgetWarning ? '#ff4d4f' : '#1677ff' }}
                        />
                        <div style={{ marginTop: 8 }}>
                            <Badge status={budgetWarning ? "error" : "processing"} text={budgetWarning ? "支出异常 (超额)" : "状态良好"} />
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={8}>
                    <Card bordered={false} className="dashboard-card">
                        <Statistic title="剩余可用预算" value={Math.max(0, budget - totalSpending)} precision={2} prefix="￥" />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">总预算: ￥{budget}</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={8}>
                    <Card bordered={false} className="dashboard-card">
                        <Statistic title="记账频率" value={data.length} suffix="次" />
                        <div style={{ marginTop: 8 }}>
                            <Text type="secondary">本月日均记账: {(data.length / 30).toFixed(1)} 次</Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16}>
                    <Card
                        title="支出分析 (ECharts)"
                        bordered={false}
                        style={{ height: '100%' }}
                        extra={
                            <Space>
                                <Tag color="blue">实时同步</Tag>
                                <Tag color="green">已加密</Tag>
                            </Space>
                        }
                    >
                        <Row gutter={24}>
                            <Col xs={24} md={12}>
                                <div style={{ height: 320 }}>
                                    {data.length > 0 ? (
                                        <ReactECharts option={getPieOption()} style={{ height: '100%' }} />
                                    ) : <Empty description="暂无分类数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
                                </div>
                            </Col>
                            <Col xs={24} md={12}>
                                <div style={{ height: 320 }}>
                                    {dailyStats.length > 0 ? (
                                        <ReactECharts option={getLineOption()} style={{ height: '100%' }} />
                                    ) : <Empty description="暂无趋势数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
                                </div>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title={<span><TrophyOutlined /> 成就勋章系统</span>} bordered={false}>
                        <List
                            itemLayout="horizontal"
                            dataSource={[
                                { title: '初级记账大师', desc: '记录了第一笔消费', achieved: data.length > 0, icon: '🥉' },
                                { title: '预算守门员', desc: '本月消费未超出预算', achieved: budget > 0 && !budgetWarning && totalSpending > 0, icon: '🥈' },
                                { title: '数据专家', desc: '拥有超过5条消费记录', achieved: data.length >= 5, icon: '🥇' }
                            ]}
                            renderItem={item => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={<div style={{ fontSize: 24, opacity: item.achieved ? 1 : 0.3 }}>{item.icon}</div>}
                                        title={<span style={{ color: item.achieved ? '#faad14' : '#bfbfbf' }}>{item.title}</span>}
                                        description={item.desc}
                                    />
                                    {item.achieved ? <Tag color="gold">已达成</Tag> : <Tag>进行中</Tag>}
                                </List.Item>
                            )}
                        />
                    </Card>
                    <Card
                        title={<span><NotificationOutlined /> 金融市场快讯</span>}
                        bordered={false}
                        style={{ marginTop: 24 }}
                        bodyStyle={{ padding: '0 24px' }}
                    >
                        <List
                            dataSource={news}
                            renderItem={item => (
                                <List.Item>
                                    <List.Item.Meta
                                        title={<a href="#" style={{ fontSize: 13 }}>{item.title}</a>}
                                        description={
                                            <Space split={<span>·</span>} style={{ fontSize: 11 }}>
                                                <span>{item.source}</span>
                                                <span>{item.date}</span>
                                            </Space>
                                        }
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>
                </Col>
            </Row>

            <Card title="最新交易详情" bordered={false}>
                <Table
                    dataSource={data.slice(0, 10)}
                    rowKey="_id"
                    pagination={false}
                    size="middle"
                    columns={[
                        { title: '日期时间', dataIndex: 'date', render: d => new Date(d).toLocaleString(), width: 200 },
                        { title: '交易项目', dataIndex: 'title' },
                        { title: '所属分类', dataIndex: 'category', render: c => <Tag color="blue">{c}</Tag> },
                        { title: '交易金额', dataIndex: 'amount', align: 'right', render: a => <Text strong>￥{a.toFixed(2)}</Text> }
                    ]}
                />
            </Card>
        </Space>
    );
};

export default Dashboard;
