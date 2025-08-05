// src/components/CtaSection.tsx
import React from 'react';

const CtaSection: React.FC = () => {
  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-6 text-center">
        <div className="glass-card p-12 max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="gradient-text">Ready to Take Your Dojo</span>
          </h2>
          <h3 className="text-3xl md:text-4xl font-bold mb-6 text-gray-300">to the Next Level?</h3>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join hundreds of other schools that trust DojoCRM to manage their business and grow their community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="glass-button glass-button-primary py-4 px-8 text-lg font-semibold">
              Start Your Free Trial
            </button>
            <button className="glass-button py-4 px-8 text-lg font-semibold text-gray-300">
              Schedule a Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
