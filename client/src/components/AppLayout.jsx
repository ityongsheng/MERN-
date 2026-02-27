import React, { useState } from 'react';
import { Layout, Menu, Button, theme, Typography, Avatar, Space, Dropdown } from 'antd';
import {
    DashboardOutlined,
    TransactionOutlined,
    BarChartOutlined,
    FileSearchOutlined,
    SettingOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const AppLayout = ({ children, onLogout }) => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const {
        token: { colorBgContainer, borderRadiusLG, colorPrimary },
    } = theme.useToken();

    const menuItems = [
        { key: '/', icon: <DashboardOutlined />, label: '仪表盘' },
        { key: '/transactions', icon: <TransactionOutlined />, label: '交易管理' },
        { key: '/analysis', icon: <BarChartOutlined />, label: '数据分析' },
        { key: '/audit-logs', icon: <FileSearchOutlined />, label: '操作日志' },
        { key: '/settings', icon: <SettingOutlined />, label: '个人设置' },
    ];

    const userMenuItems = [
        { key: 'settings', label: '个人设置', icon: <SettingOutlined />, onClick: () => navigate('/settings') },
        { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true, onClick: onLogout },
    ];

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                theme="dark"
                width={240}
                style={{
                    boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
                    zIndex: 10,
                }}
            >
                <div style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    padding: collapsed ? '0' : '0 24px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    background: '#002140',
                    transition: 'all 0.2s'
                }}>
                    <div style={{
                        width: 32,
                        height: 32,
                        background: colorPrimary,
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px'
                    }}>
                        💰
                    </div>
                    {!collapsed && (
                        <Title level={4} style={{ color: 'white', margin: '0 0 0 12px', fontSize: '16px', fontWeight: 600 }}>
                            消费分析平台
                        </Title>
                    )}
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ border: 'none', marginTop: 16 }}
                />
            </Sider>
            <Layout style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
                <Header style={{
                    padding: '0 24px 0 0',
                    background: colorBgContainer,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 1px 4px rgba(0,21,41,.08)',
                    zIndex: 9,
                }}>
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ fontSize: '18px', width: 64, height: 64 }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                            <Space size={12} style={{ cursor: 'pointer', padding: '0 12px', borderRadius: 4, transition: 'all 0.3s' }}>
                                <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: colorPrimary }} />
                                <Text strong>管理员</Text>
                            </Space>
                        </Dropdown>
                    </div>
                </Header>
                <Content
                    style={{
                        padding: 24,
                        flex: 1,
                        overflowY: 'auto',
                        background: '#f5f7f9',
                    }}
                >
                    <div style={{
                        minHeight: '100%',
                        maxWidth: 1400,
                        margin: '0 auto'
                    }}>
                        {children}
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default AppLayout;
