import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Select, Radio, Space, Empty, Spin } from 'antd';
import ReactECharts from 'echarts-for-react';

const { Title, Text } = Typography;

const Analysis = ({ authAxios }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [chartType, setChartType] = useState('pie');

    useEffect(() => {
        setLoading(true);
        authAxios.get('/transactions')
            .then(res => setData(res.data))
            .finally(() => setLoading(false));
    }, []);

    const getPieOption = () => {
        const stats = data.reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + item.amount;
            return acc;
        }, {});
        return {
            tooltip: { trigger: 'item', formatter: '{b}: ￥{c} ({d}%)' },
            legend: { bottom: '0%', left: 'center' },
            series: [{
                name: '支出分类',
                type: 'pie',
                radius: ['45%', '75%'],
                avoidLabelOverlap: false,
                itemStyle: { borderRadius: 12, borderColor: '#fff', borderWidth: 4 },
                label: { show: false, position: 'center' },
                emphasis: { label: { show: true, fontSize: '20', fontWeight: 'bold' } },
                data: Object.keys(stats).map(k => ({ name: k, value: stats[k] }))
            }]
        };
    };

    const getBarOption = () => {
        const stats = data.reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + item.amount;
            return acc;
        }, {});
        return {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { top: '10%', left: '3%', right: '4%', bottom: '15%', containLabel: true },
            xAxis: {
                type: 'category',
                data: Object.keys(stats),
                axisLabel: { interval: 0, rotate: 30 }
            },
            yAxis: { type: 'value', name: '金额 (￥)' },
            series: [{
                data: Object.values(stats),
                type: 'bar',
                barWidth: '40%',
                itemStyle: {
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#1677ff' }, { offset: 1, color: '#69b1ff' }]
                    },
                    borderRadius: [4, 4, 0, 0]
                }
            }]
        };
    };

    const getTimelineOption = () => {
        const stats = data.reduce((acc, item) => {
            const date = new Date(item.date).toLocaleDateString();
            acc[date] = (acc[date] || 0) + item.amount;
            return acc;
        }, {});
        const sortedDates = Object.keys(stats).sort((a, b) => new Date(a) - new Date(b));
        return {
            tooltip: { trigger: 'axis' },
            grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
            xAxis: { type: 'category', boundaryGap: false, data: sortedDates },
            yAxis: { type: 'value', name: '支出' },
            series: [{
                name: '日支出',
                data: sortedDates.map(d => stats[d]),
                type: 'line',
                smooth: true,
                symbolSize: 8,
                itemStyle: { color: '#1677ff' },
                areaStyle: {
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: 'rgba(22, 119, 255, 0.3)' }, { offset: 1, color: 'rgba(22, 119, 255, 0)' }]
                    }
                },
                lineStyle: { width: 3 }
            }]
        };
    };

    if (loading) return <div style={{ height: 400, display: 'flex', justifyContent: 'center', alignItems: 'center' }}><Spin size="large" /></div>;

    return (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div>
                <Title level={2} style={{ margin: 0 }}>多维数据分析</Title>
                <Text type="secondary">通过多维可视化图表洞察您的消费模式与财务趋势。</Text>
            </div>

            <Row gutter={[24, 24]}>
                <Col span={24}>
                    <Card
                        title="收支结构分析"
                        bordered={false}
                        extra={
                            <Radio.Group value={chartType} onChange={e => setChartType(e.target.value)} size="small">
                                <Radio.Button value="pie">饼状图</Radio.Button>
                                <Radio.Button value="bar">柱状图</Radio.Button>
                            </Radio.Group>
                        }
                    >
                        {data.length > 0 ? (
                            <ReactECharts
                                option={chartType === 'pie' ? getPieOption() : getBarOption()}
                                style={{ height: 450 }}
                                opts={{ renderer: 'svg' }}
                            />
                        ) : <Empty description="暂无交易数据，无法生成分析" />}
                    </Card>
                </Col>
                <Col span={24}>
                    <Card title="收支时间线趋势" bordered={false}>
                        {data.length > 0 ? (
                            <ReactECharts option={getTimelineOption()} style={{ height: 400 }} opts={{ renderer: 'svg' }} />
                        ) : <Empty description="暂无时间线数据" />}
                    </Card>
                </Col>
            </Row>
        </Space>
    );
};

export default Analysis;
