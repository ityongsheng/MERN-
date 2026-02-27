import React, { useState, useEffect } from 'react';
import { Table, Card, Typography, Tag, Space, Input, Row, Col } from 'antd';
import { SearchOutlined, SafetyCertificateOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const AuditLogs = ({ authAxios }) => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        setLoading(true);
        authAxios.get('/audit-logs')
            .then(res => setLogs(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const getActionTag = (action) => {
        const actionsMap = {
            'LOGIN': { color: 'green', label: '账户登录' },
            'CREATE_TRANSACTION': { color: 'blue', label: '新增记录' },
            'UPDATE_TRANSACTION': { color: 'orange', label: '编辑记录' },
            'DELETE_TRANSACTION': { color: 'red', label: '删除记录' },
            'UPDATE_SETTINGS': { color: 'purple', label: '配置更新' }
        };
        const config = actionsMap[action] || { color: 'default', label: action };
        return <Tag color={config.color}>{config.label}</Tag>;
    };

    const columns = [
        {
            title: '操作时间',
            dataIndex: 'timestamp',
            render: t => <Text type="secondary">{new Date(t).toLocaleString()}</Text>,
            width: 200,
            sorter: (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        },
        {
            title: '动作指纹',
            dataIndex: 'action',
            render: a => getActionTag(a),
            width: 140
        },
        {
            title: '管理员',
            dataIndex: 'username',
            width: 120
        },
        {
            title: '变更细节',
            dataIndex: 'details',
            render: d => (
                <div style={{
                    background: '#f8f9fa',
                    padding: '8px 12px',
                    borderRadius: 4,
                    border: '1px solid #eef0f2',
                    fontSize: 12,
                    fontFamily: 'monospace',
                    maxHeight: 100,
                    overflowY: 'auto'
                }}>
                    {JSON.stringify(d, null, 2)}
                </div>
            )
        },
        {
            title: '来源IP',
            dataIndex: 'ip',
            width: 140,
            render: ip => <Tag icon={<SafetyCertificateOutlined />}>{ip || '127.0.0.1'}</Tag>
        }
    ];

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(searchText.toLowerCase()) ||
        log.username?.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div>
                <Title level={2} style={{ margin: 0 }}>系统审计日志</Title>
                <Text type="secondary">透明化记录账户的所有关键操作，确保财务数据的安全可追溯。</Text>
            </div>

            <Card bordered={false}>
                <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                    <Col>
                        <Title level={5} style={{ margin: 0 }}>安全审计流水</Title>
                    </Col>
                    <Col>
                        <Input
                            placeholder="通过动作或用户搜索..."
                            prefix={<SearchOutlined />}
                            onChange={e => setSearchText(e.target.value)}
                            style={{ width: 300 }}
                            allowClear
                        />
                    </Col>
                </Row>

                <Table
                    dataSource={filteredLogs}
                    columns={columns}
                    rowKey="_id"
                    loading={loading}
                    pagination={{ pageSize: 12 }}
                    size="middle"
                />
            </Card>
        </Space>
    );
};

export default AuditLogs;
