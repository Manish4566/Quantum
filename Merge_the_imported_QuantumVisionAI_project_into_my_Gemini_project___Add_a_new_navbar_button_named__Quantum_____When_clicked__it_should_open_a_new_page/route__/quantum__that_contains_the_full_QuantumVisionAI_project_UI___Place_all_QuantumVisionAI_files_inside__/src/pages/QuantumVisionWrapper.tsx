
import React from 'react';
import QuantumVisionApp from './quantum/qv_App'; // Correct path to the QVA app

const QuantumVisionWrapper: React.FC = () => {
  return (
    <div className="w-full h-full"> {/* Ensures it fills the space in Gemini's layout */}
      <QuantumVisionApp />
    </div>
  );
};

export default QuantumVisionWrapper;
