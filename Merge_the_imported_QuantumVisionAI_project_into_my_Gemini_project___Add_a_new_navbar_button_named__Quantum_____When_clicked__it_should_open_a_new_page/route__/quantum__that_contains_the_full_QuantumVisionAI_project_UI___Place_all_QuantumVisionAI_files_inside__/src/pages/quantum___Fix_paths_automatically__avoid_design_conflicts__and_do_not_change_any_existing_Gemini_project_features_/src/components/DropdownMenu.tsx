import React from 'react';

interface DropdownMenuProps {
  children: React.ReactNode;
  className?: string;
  menuRef: React.RefObject<HTMLDivElement> | null;
  buttonRef: React.RefObject<HTMLButtonElement> | React.RefObject<HTMLDivElement> | null;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({ children, className, menuRef, buttonRef }) => {
  return (
    <div ref={menuRef} className={`dropdown-menu ${className || ''}`}>
      {children}
    </div>
  );
};