import React from 'react';
import { ActiveView } from '../utils/types';
import { viewTitles } from '../utils/constants';
import { UpgradeIcon } from './Icons';

interface HeaderProps {
  activeView: ActiveView;
}

export const Header: React.FC<HeaderProps> = ({ activeView }) => {
  return (
    <header className="header">
      <div className="header-left">
        <h1>{viewTitles[activeView]}</h1>
      </div>
      <div className="header-right">
        <button className="upgrade-btn"><UpgradeIcon /> <span>Upgrade</span></button>
        <div className="user-avatar">
          M
          <div className="notification-dot"></div>
        </div>
      </div>
    </header>
  );
};