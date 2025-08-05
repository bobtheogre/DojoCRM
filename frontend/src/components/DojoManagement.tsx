import React, { useState } from 'react';
import { useDojos, useDojo } from '../hooks/useCrmData';
import type { Dojo } from '../lib/schema';

interface DojoWithStats extends Dojo {
  stats?: {
    students: number;
    classes: number;
    leads: number;
  };
}

const DojoManagement: React.FC = () => {
  const { dojos, isLoading, error, refetch } = useDojos();
  const [selectedDojoId, setSelectedDojoId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-red-600 dark:text-red-400">
          <h2 className="text-lg font-medium mb-2">Error Loading Dojos</h2>
          <p>{error}</p>
          <button 
            onClick={refetch}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dojo Management
        </h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
          Add New Dojo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dojo List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              All Dojos ({dojos.length})
            </h2>
          </div>
          <div className="p-6">
            {dojos.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No dojos found. Create your first dojo to get started.
              </p>
            ) : (
              <div className="space-y-4">
                {dojos.map((dojo) => (
                  <DojoCard 
                    key={dojo.id} 
                    dojo={dojo} 
                    isSelected={selectedDojoId === dojo.id}
                    onClick={() => setSelectedDojoId(dojo.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dojo Details */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Dojo Details
            </h2>
          </div>
          <div className="p-6">
            {selectedDojoId ? (
              <DojoDetails dojoId={selectedDojoId} />
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                Select a dojo to view details
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface DojoCardProps {
  dojo: Dojo;
  isSelected: boolean;
  onClick: () => void;
}

const DojoCard: React.FC<DojoCardProps> = ({ dojo, isSelected, onClick }) => {
  return (
    <div
      className={`p-4 rounded-lg border cursor-pointer transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 dark:text-white">
            {dojo.name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {dojo.city}, {dojo.stateProvince}
          </p>
          {dojo.martialArtsStyle && (
            <span className="inline-block px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded mt-2">
              {dojo.martialArtsStyle}
            </span>
          )}
        </div>
        <div className="text-right">
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
            dojo.isActive 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
          }`}>
            {dojo.isActive ? 'Active' : 'Inactive'}
          </div>
        </div>
      </div>
    </div>
  );
};

interface DojoDetailsProps {
  dojoId: string;
}

const DojoDetails: React.FC<DojoDetailsProps> = ({ dojoId }) => {
  const { dojo, isLoading, error } = useDojo(dojoId);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
      </div>
    );
  }

  if (error || !dojo) {
    return (
      <div className="text-red-600 dark:text-red-400">
        <p>Error loading dojo details: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
          {dojo.name}
        </h3>
        <div className="space-y-2 text-sm">
          {dojo.description && (
            <p className="text-gray-600 dark:text-gray-300">{dojo.description}</p>
          )}
          <div className="grid grid-cols-1 gap-2">
            <div>
              <span className="font-medium text-gray-900 dark:text-white">Address:</span>
              <p className="text-gray-600 dark:text-gray-300">
                {dojo.addressLine1}
                {dojo.addressLine2 && <br />}
                {dojo.addressLine2}
                <br />
                {dojo.city}, {dojo.stateProvince} {dojo.postalCode}
                <br />
                {dojo.country}
              </p>
            </div>
            {dojo.phone && (
              <div>
                <span className="font-medium text-gray-900 dark:text-white">Phone:</span>
                <span className="ml-2 text-gray-600 dark:text-gray-300">{dojo.phone}</span>
              </div>
            )}
            {dojo.email && (
              <div>
                <span className="font-medium text-gray-900 dark:text-white">Email:</span>
                <span className="ml-2 text-gray-600 dark:text-gray-300">{dojo.email}</span>
              </div>
            )}
            {dojo.websiteUrl && (
              <div>
                <span className="font-medium text-gray-900 dark:text-white">Website:</span>
                <a 
                  href={dojo.websiteUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="ml-2 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {dojo.websiteUrl}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Statistics */}
      {(dojo as DojoWithStats).stats && (
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Statistics</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {(dojo as DojoWithStats).stats!.students}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Students</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {(dojo as DojoWithStats).stats!.classes}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Classes</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {(dojo as DojoWithStats).stats!.leads}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Leads</div>
            </div>
          </div>
        </div>
      )}

      {/* Additional Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {dojo.martialArtsStyle && (
          <div>
            <span className="font-medium text-gray-900 dark:text-white">Martial Arts Style:</span>
            <span className="ml-2 text-gray-600 dark:text-gray-300">{dojo.martialArtsStyle}</span>
          </div>
        )}
        {dojo.establishedDate && (
          <div>
            <span className="font-medium text-gray-900 dark:text-white">Established:</span>
            <span className="ml-2 text-gray-600 dark:text-gray-300">
              {new Date(dojo.establishedDate).toLocaleDateString()}
            </span>
          </div>
        )}
        {dojo.maxStudents && (
          <div>
            <span className="font-medium text-gray-900 dark:text-white">Max Students:</span>
            <span className="ml-2 text-gray-600 dark:text-gray-300">{dojo.maxStudents}</span>
          </div>
        )}
        {dojo.monthlyFeeDefault && (
          <div>
            <span className="font-medium text-gray-900 dark:text-white">Monthly Fee:</span>
            <span className="ml-2 text-gray-600 dark:text-gray-300">${dojo.monthlyFeeDefault}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors">
          Edit Dojo
        </button>
        <button className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
          View Details
        </button>
      </div>
    </div>
  );
};

export default DojoManagement;
