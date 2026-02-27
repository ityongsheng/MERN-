import React, { useState } from 'react';
import { Card, Form, Input, Button, message, Typography } from 'antd';
import { RocketOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;

const Login = ({ apiBase, onLoginSuccess }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (values) => {
        setLoading(true);
        try {
            const res = await axios.post(`${apiBase}/auth/login`, values);
            onLoginSuccess(res.data);
            message.success('登录成功，欢迎回来！');
        } catch (err) {
            message.error(err.response?.data?.error || '登录失败，请检查账号密码');
        } finally { setLoading(false); }
    };

    const handleRegister = async (values) => {
        if (values.password !== values.confirmPassword) {
            return message.error('两次密码输入不一致');
        }
        setLoading(true);
        try {
            await axios.post(`${apiBase}/auth/register`, values);
            message.success('注册成功，请使用账号登录');
            setIsRegistering(false);
        } catch (err) {
            message.error(err.response?.data?.error || '注册失败');
        } finally { setLoading(false); }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            background: 'linear-gradient(135deg, #001529 0%, #003a8c 100%)'
        }}>
            <Card
                style={{ width: 400, borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                title={<Title level={3} style={{ textAlign: 'center', margin: '10px 0' }}>{isRegistering ? "📝 注册账户" : "🔐 消费分析平台"}</Title>}
            >
                {isRegistering ? (
                    <Form onFinish={handleRegister} layout="vertical">
                        <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input size="large" /></Form.Item>
                        <Form.Item name="password" label="密码" rules={[{ required: true }]}><Input.Password size="large" /></Form.Item>
                        <Form.Item name="confirmPassword" label="确认密码" rules={[{ required: true }]}><Input.Password size="large" /></Form.Item>
                        <Button type="primary" htmlType="submit" block size="large" loading={loading}>立即注册</Button>
                        <Button type="link" block onClick={() => setIsRegistering(false)} style={{ marginTop: 8 }}>已有账号？直接登录</Button>
                    </Form>
                ) : (
                    <Form onFinish={handleLogin} layout="vertical">
                        <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input size="large" /></Form.Item>
                        <Form.Item name="password" label="密码" rules={[{ required: true }]}><Input.Password size="large" /></Form.Item>
                        <Button type="primary" htmlType="submit" block size="large" icon={<RocketOutlined />} loading={loading}>安全启动</Button>
                        <Button type="link" block onClick={() => setIsRegistering(true)} style={{ marginTop: 8 }}>还没有账号？点击注册</Button>
                    </Form>
                )}
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Personal Consumption Full-Stack Analysis Platform v2.0</Text>
                </div>
            </Card>
        </div>
    );
};

export default Login;
