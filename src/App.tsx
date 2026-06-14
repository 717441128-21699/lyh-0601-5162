import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import DashboardPage from '@/pages/DashboardPage';
import TaskListPage from '@/pages/TaskListPage';
import TaskCreatePage from '@/pages/TaskCreatePage';
import TaskDetailPage from '@/pages/TaskDetailPage';
import AlertCenterPage from '@/pages/AlertCenterPage';
import RecommendationPage from '@/pages/RecommendationPage';
import ApprovalWorkbenchPage from '@/pages/ApprovalWorkbenchPage';
import StatisticsPage from '@/pages/StatisticsPage';
import ExportCenterPage from '@/pages/ExportCenterPage';
import SettingsPage from '@/pages/SettingsPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="tasks" element={<TaskListPage />} />
          <Route path="tasks/new" element={<TaskCreatePage />} />
          <Route path="tasks/:id" element={<TaskDetailPage />} />
          <Route path="alerts" element={<AlertCenterPage />} />
          <Route path="recommend" element={<RecommendationPage />} />
          <Route path="approval" element={<ApprovalWorkbenchPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="export" element={<ExportCenterPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
