import React, { useState, useEffect } from 'react';
import { Card, Form, InputNumber, Button, message, Typography, Divider, Switch } from 'antd';
import { SettingOutlined, SecurityScanOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Settings = ({ authAxios, budget, setBudget }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        form.setFieldsValue({ monthlyBudget: budget });
    }, [budget]);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await authAxios.post('/user/settings', values);
            setBudget(values.monthlyBudget);
            message.success('设置保存成功');
        } catch (err) { message.error('保存失败'); }
        finally { setLoading(false); }
    };

    return (
        <Card title={<span><SettingOutlined /> 个人偏好设置</span>} style={{ maxWidth: 600 }}>
            <Form form={form} layout="vertical" onFinish={onFinish}>
                <Title level={5}>财务预算</Title>
                <Text type="secondary">设置你的月度消费上限，超额时系统将给出红色预警。</Text>
                <Form.Item name="monthlyBudget" label="月度预算金额" rules={[{ required: true }]} style={{ marginTop: 16 }}>
                    <InputNumber style={{ width: '100%' }} prefix="￥" min={0} />
                </Form.Item>

                <Divider />

                <Title level={5}>界面偏好</Title>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>开启深色模式 (暂仅支持侧边栏)</Text>
                    <Switch defaultChecked />
                </div>

                <Divider />

                <Title level={5}>账户安全</Title>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>操作日志审计</Text>
                    <Tag color="green">已开启</Tag>
                </div>

                <Button type="primary" htmlType="submit" loading={loading} style={{ marginTop: 24 }} block>
                    保存所有更改
                </Button>
            </Form>
        </Card>
    );
};

import { Tag } from 'antd'; // Add missing import
export default Settings;
