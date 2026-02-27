import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import axios from 'axios';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analysis from './pages/Analysis';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import Login from './pages/Login';
import './App.css';

const API_BASE = 'http://localhost:5001/api';

const App = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [budget, setBudget] = useState(0);

    const authAxios = axios.create({
        baseURL: API_BASE,
    });

    // Request interceptor to attach token
    authAxios.interceptors.request.use(config => {
        const curToken = localStorage.getItem('token');
        if (curToken) {
            config.headers.Authorization = `Bearer ${curToken}`;
        }
        return config;
    });

    const handleLoginSuccess = (data) => {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setBudget(data.monthlyBudget || 0);
        setIsLoggedIn(true);
    };

    const handleLogout = () => {
        localStorage.clear();
        setIsLoggedIn(false);
        setToken(null);
    };

    useEffect(() => {
        if (isLoggedIn) {
            authAxios.get('/user/settings')
                .then(res => setBudget(res.data.monthlyBudget))
                .catch(() => handleLogout());
        }
    }, [isLoggedIn]);

    const appTheme = {
        algorithm: theme.defaultAlgorithm,
        token: {
            colorPrimary: '#1677ff',
            borderRadius: 8,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
        },
        components: {
            Layout: {
                headerBg: '#ffffff',
                headerPadding: '0 24px',
                siderBg: '#001529',
            },
            Card: {
                boxShadowTertiary: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)',
            }
        }
    };

    if (!isLoggedIn) {
        return (
            <ConfigProvider theme={appTheme}>
                <Login apiBase={API_BASE} onLoginSuccess={handleLoginSuccess} />
            </ConfigProvider>
        );
    }

    return (
        <ConfigProvider theme={appTheme}>
            <AppLayout onLogout={handleLogout}>
                <Routes>
                    <Route path="/" element={<Dashboard authAxios={authAxios} />} />
                    <Route path="/transactions" element={<Transactions authAxios={authAxios} />} />
                    <Route path="/analysis" element={<Analysis authAxios={authAxios} />} />
                    <Route path="/audit-logs" element={<AuditLogs authAxios={authAxios} />} />
                    <Route path="/settings" element={<Settings authAxios={authAxios} budget={budget} setBudget={setBudget} />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AppLayout>
        </ConfigProvider>
    );
};

export default App;