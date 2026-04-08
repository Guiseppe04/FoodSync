import { RouterProvider } from 'react-router';
import { RetailProvider } from './context/RetailContext';
import { router } from './routes';

export default function App() {
  return (
    <RetailProvider>
      <RouterProvider router={router} />
    </RetailProvider>
  );
}
