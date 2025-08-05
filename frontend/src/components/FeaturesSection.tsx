// src/components/FeaturesSection.tsx
import React from 'react';

const FeatureCard: React.FC<{ title: string; description: string; icon: string }> = ({ title, description, icon }) => (
    <div className="glass-card p-8 text-center h-full">
        <div className="text-6xl mb-6">{icon}</div>
        <h3 className="text-2xl font-bold mb-4 gradient-text">{title}</h3>
        <p className="text-gray-300 leading-relaxed">{description}</p>
    </div>
);

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-6">
            <span className="gradient-text">Everything You Need</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            to Run a Successful Dojo
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard 
            icon="👥"
            title="Student Management"
            description="Track attendance, progress, and payments with ease. Keep all student information organized and accessible in one powerful dashboard."
          />
          <FeatureCard 
            icon="📅"
            title="Class Scheduling"
            description="Create and manage class schedules effortlessly. Allow students to book classes online and send automated reminders."
          />
          <FeatureCard 
            icon="💳"
            title="Billing & Payments"
            description="Automate invoicing, accept online payments, and manage subscriptions. Reduce administrative overhead and focus on teaching."
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
