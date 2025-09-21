"use client"
import React from 'react'
import { Provider } from 'react-redux';
import { store } from '@/lib/store';
import ReactQueryProvider from '@/lib/react-query';

function AppProvider({children}: {children: React.ReactNode}) {
    return (
        <Provider store={store}>
          <ReactQueryProvider>
            {children}
          </ReactQueryProvider>
        </Provider>
  )
}

export default AppProvider