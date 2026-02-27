import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, message, Popconfirm, Card, Row, Col, Typography, Tag, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Transactions = ({ authAxios }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await authAxios.get('/transactions');
            setData(res.data);
        } catch (err) { message.error('获取数据失败'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAdd = () => {
        setEditingItem(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingItem(record);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await authAxios.delete(`/transactions/${id}`);
            message.success('删除成功');
            fetchData();
        } catch (err) { message.error('删除失败'); }
    };

    const handleModalOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingItem) {
                await authAxios.put(`/transactions/${editingItem._id}`, values);
                message.success('更新成功');
            } else {
                await authAxios.post('/transactions', values);
                message.success('记录添加成功');
            }
            setIsModalOpen(false);
            fetchData();
        } catch (err) { console.error(err); }
    };

    const exportCSV = async () => {
        try {
            const response = await authAxios.get('/transactions/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `财务导出_${new Date().toLocaleDateString()}.csv`);
            document.body.appendChild(link);
            link.click();
            message.success('导出成功');
        } catch (err) { message.error('导出失败'); }
    };

    const filteredData = data.filter(item =>
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.category.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        {
            title: '日期时间',
            dataIndex: 'date',
            key: 'date',
            render: d => new Date(d).toLocaleString(),
            sorter: (a, b) => new Date(a.date) - new Date(b.date),
            width: 220
        },
        {
            title: '交易项目',
            dataIndex: 'title',
            key: 'title',
            render: t => <Text strong>{t}</Text>
        },
        {
            title: '分类',
            dataIndex: 'category',
            key: 'category',
            render: c => {
                const colors = { '餐饮': 'orange', '交通': 'blue', '购物': 'purple', '娱乐': 'magenta', '医疗': 'red', '教育': 'green' };
                return <Tag color={colors[c] || 'default'}>{c}</Tag>;
            },
            filters: Array.from(new Set(data.map(i => i.category))).map(v => ({ text: v, value: v })),
            onFilter: (value, record) => record.category === value,
        },
        {
            title: '交易金额',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: a => <Text style={{ color: '#1677ff', fontWeight: 'bold' }}>￥{a.toFixed(2)}</Text>,
            sorter: (a, b) => a.amount - b.amount
        },
        {
            title: '管理',
            key: 'action',
            fixed: 'right',
            width: 200,
            render: (_, record) => (
                <Space size="middle">
                    <Tooltip title="编辑记录">
                        <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    </Tooltip>
                    <Tooltip title="删除记录">
                        <Popconfirm title="确定删除这条记录吗？" onConfirm={() => handleDelete(record._id)} okText="确定" cancelText="取消">
                            <Button type="text" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <Title level={2} style={{ margin: 0 }}>交易明细管理</Title>
                    <Text type="secondary">管理和审计您的所有历史消费记录。</Text>
                </div>
                <Space>
                    <Button icon={<DownloadOutlined />} onClick={exportCSV}>导出数据</Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增交易</Button>
                </Space>
            </div>

            <Card bordered={false} bodyStyle={{ padding: '0 24px 24px 24px' }}>
                <div style={{ padding: '24px 0', borderBottom: '1px solid #f0f0f0', marginBottom: 24, display: 'flex', justifyContent: 'flex-end' }}>
                    <Input
                        placeholder="搜索项目名称、分类"
                        prefix={<SearchOutlined />}
                        onChange={e => setSearchText(e.target.value)}
                        style={{ width: 320 }}
                        size="large"
                        allowClear
                    />
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredData}
                    rowKey="_id"
                    loading={loading}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `共 ${total} 条记录`
                    }}
                    scroll={{ x: 800 }}
                />
            </Card>

            <Modal
                title={editingItem ? "✏️ 编辑交易记录" : "➕ 新增交易记录"}
                open={isModalOpen}
                onOk={handleModalOk}
                onCancel={() => setIsModalOpen(false)}
                destroyOnClose
                okText="确认保存"
                cancelText="取消"
            >
                <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
                    <Form.Item name="title" label="交易项目" rules={[{ required: true, message: '请输入项目名称' }]}>
                        <Input placeholder="例如：美团外卖、电影票" size="large" />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="amount" label="交易金额" rules={[{ required: true, message: '请输入金额' }]}>
                                <InputNumber
                                    style={{ width: '100%' }}
                                    prefix="￥"
                                    min={0.01}
                                    size="large"
                                    placeholder="0.00"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="category" label="项目分类" initialValue="其他">
                                <Select size="large">
                                    {['餐饮', '交通', '购物', '娱乐', '医疗', '教育', '其他'].map(v => (
                                        <Select.Option key={v} value={v}>{v}</Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </Space>
    );
};

export default Transactions;
