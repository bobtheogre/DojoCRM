// src/components/Footer.tsx
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="relative py-8">
      <div className="container mx-auto px-6">
        <div className="glass-card p-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <span className="text-2xl font-bold gradient-text">DojoCRM</span>
              <p className="text-gray-400 mt-2">&copy; 2025 DojoCRM. All rights reserved.</p>
            </div>
            <div className="flex flex-wrap gap-6">
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-300">Privacy Policy</a>
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-300">Terms of Service</a>
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-300">Support</a>
              <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-300">Contact</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
