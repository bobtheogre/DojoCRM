import { useState, useEffect } from 'react';
import { DashboardService, LeadsService, StudentsService, ClassesService, DojosService } from '../lib/services';
import type { Lead, Student, Class, Dojo } from '../lib/schema';

interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalClasses: number;
  activeClasses: number;
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  trialScheduled: number;
  enrolledLeads: number;
}

interface DashboardActivity {
  recentLeads: Lead[];
  recentStudents: Student[];
  todaysAttendance: number;
}

export const useDashboardData = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<DashboardActivity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [dashboardStats, dashboardActivity] = await Promise.all([
        DashboardService.getStats(),
        DashboardService.getRecentActivity(),
      ]);

      setStats({
        totalStudents: dashboardStats.students.total,
        activeStudents: dashboardStats.students.active,
        totalClasses: dashboardStats.classes.total,
        activeClasses: dashboardStats.classes.active,
        totalLeads: dashboardStats.leads.total,
        newLeads: dashboardStats.leads.new,
        contactedLeads: dashboardStats.leads.contacted,
        trialScheduled: dashboardStats.leads.trialScheduled,
        enrolledLeads: dashboardStats.leads.enrolled,
      });

      setActivity(dashboardActivity);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return {
    stats,
    activity,
    isLoading,
    error,
    refetch: fetchDashboardData,
  };
};

export const useLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await LeadsService.getAll();
      setLeads(data);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch leads');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  return {
    leads,
    isLoading,
    error,
    refetch: fetchLeads,
  };
};

export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await StudentsService.getAll();
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch students');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return {
    students,
    isLoading,
    error,
    refetch: fetchStudents,
  };
};

export const useClasses = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await ClassesService.getAll();
      setClasses(data);
    } catch (err) {
      console.error('Error fetching classes:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch classes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return {
    classes,
    isLoading,
    error,
    refetch: fetchClasses,
  };
};

export const useDojos = () => {
  const [dojos, setDojos] = useState<Dojo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDojos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await DojosService.getAll();
      setDojos(data);
    } catch (err) {
      console.error('Error fetching dojos:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dojos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDojos();
  }, []);

  return {
    dojos,
    isLoading,
    error,
    refetch: fetchDojos,
  };
};

export const useDojo = (id: string) => {
  const [dojo, setDojo] = useState<Dojo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchDojo = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await DojosService.getDojoWithStats(id);
        setDojo(data);
      } catch (err) {
        console.error('Error fetching dojo:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch dojo');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDojo();
  }, [id]);

  const refetch = async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const data = await DojosService.getDojoWithStats(id);
      setDojo(data);
    } catch (err) {
      console.error('Error fetching dojo:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dojo');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    dojo,
    isLoading,
    error,
    refetch,
  };
};
