import React, { ReactNode } from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: ReactNode;
  leftSidebar?: ReactNode;
  rightSidebar?: ReactNode;
  fullWidth?: boolean;
}

const Layout = ({ children, leftSidebar, rightSidebar, fullWidth }: LayoutProps) => {
  return (
    <div style={{ paddingTop: '56px', minHeight: '100vh', background: 'var(--fb-gray)' }}>
      <Navbar />
      <div style={{
        maxWidth: fullWidth ? '100%' : '1440px',
        margin: '0 auto',
        display: 'flex',
        gap: '0',
        minHeight: 'calc(100vh - 56px)',
      }}>
        {leftSidebar && (
          <div style={{
            width: '280px',
            flexShrink: 0,
            padding: '16px',
            position: 'sticky',
            top: '56px',
            height: 'calc(100vh - 56px)',
            overflow: 'auto',
          }}>
            {leftSidebar}
          </div>
        )}
        <div style={{
          flex: 1,
          padding: '16px',
          maxWidth: leftSidebar || rightSidebar ? 'calc(100% - 280px)' : '100%',
        }}>
          {children}
        </div>
        {rightSidebar && (
          <div style={{
            width: '320px',
            flexShrink: 0,
            padding: '16px',
            position: 'sticky',
            top: '56px',
            height: 'calc(100vh - 56px)',
            overflow: 'auto',
          }}>
            {rightSidebar}
          </div>
        )}
      </div>
    </div>
  );
};

export default Layout;
