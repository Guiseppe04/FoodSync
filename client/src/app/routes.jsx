import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Sales } from './pages/Sales';
import { Logistics } from './pages/Logistics';
import { Analytics } from './pages/Analytics';
import { Payments } from './pages/Payments';
import { Settings } from './pages/Settings';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'inventory', Component: Inventory },
      { path: 'sales', Component: Sales },
      { path: 'logistics', Component: Logistics },
      { path: 'analytics', Component: Analytics },
      { path: 'payments', Component: Payments },
      { path: 'settings', Component: Settings },
    ],
  },
]);
