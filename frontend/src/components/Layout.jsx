import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#F8FAF9]">
      <Sidebar />
      <div className="pl-64 flex flex-col flex-1">
        <main className="p-8 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
