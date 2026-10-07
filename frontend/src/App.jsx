import React from 'react';
import { RouterProvider, useRouter } from './router';
import Home from './pages/Home';
import StockPage from './pages/StockPage';

function AppRoutes() {
  const { ticker } = useRouter();

  if (ticker) {
    return <StockPage ticker={ticker} />;
  }

  return <Home />;
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}