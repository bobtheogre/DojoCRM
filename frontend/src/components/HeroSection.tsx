// src/components/HeroSection.tsx
import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <section className="relative h-screen flex items-center justify-center">
      <div className="relative z-10 text-center p-8">
        <div className="glass-card p-12 max-w-4xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-bold mb-6">
            <span className="gradient-text">Manage Your Dojo</span>
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-300">Like a Grandmaster</h2>
          <p className="text-xl md:text-2xl mb-8 text-gray-300 max-w-3xl mx-auto">
            The all-in-one CRM for martial arts schools. Streamline your operations, grow your student base, and focus on what you do best - teaching.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="glass-button glass-button-primary py-4 px-8 text-lg font-semibold">
              Get Started for Free
            </button>
            <button className="glass-button py-4 px-8 text-lg font-semibold text-gray-300">
              Watch Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
