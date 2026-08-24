import React, { useState, useMemo, useEffect } from 'react';
import {
  Wrench,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  Plus,
  Search,
  Filter,
  RotateCcw,
  History,
  Sparkles,
  Cpu,
  Flame,
  Scissors,
  Printer,
  ArrowRight,
  Download,
  FileSpreadsheet,
  Trash2,
  Edit3,
  Zap,
  DollarSign,
  FileText,
  Check,
  X,
  AlertCircle,
  Thermometer,
  Activity,
  Layers,
  Info,
  ChevronRight,
  Boxes,
  BellRing,
  ThermometerSnowflake,
} from 'lucide-react';
import {
  MachineFleetItem,
  MachineMaintenanceTask,
  MaintenanceLogEntry,
  MachineType,
  LanguageMode,
  WorkflowPackage,
} from '../types';
import { INITIAL_MACHINE_FLEET, INITIAL_MAINTENANCE_LOGS } from '../data/maintenanceDatabase';
import { MachineUsageIntensityChart } from './MachineUsageIntensityChart';
import {
  calculateShiftIntensity,
  ShiftIntensityBadge,
  ShiftIntensityVisualCard,
  ShiftIntensityFleetOverviewBanner,
} from './ShiftIntensityIndicator';

interface MachineMaintenanceSchedulerProps {
  language: LanguageMode;
  currentWorkflow?: WorkflowPackage;
  onNavigateToTab?: (tab: string) => void;
}

export const MachineMaintenanceScheduler: React.FC<MachineMaintenanceSchedulerProps> = ({
  language,
  currentWorkflow,
  onNavigateToTab,
}) => {
  // Machine Fleet State with LocalStorage persistence
  const [machines, setMachines] = useState<MachineFleetItem[]>(() => {
    try {
      const saved = localStorage.getItem('fabflow_machine_maintenance_fleet');
      return saved ? JSON.parse(saved) : INITIAL_MACHINE_FLEET;
    } catch {
      return INITIAL_MACHINE_FLEET;
    }
  });

  // Maintenance Service Logs with LocalStorage persistence
  const [serviceLogs, setServiceLogs] = useState<MaintenanceLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem('fabflow_maintenance_logs');
      return saved ? JSON.parse(saved) : INITIAL_MAINTENANCE_LOGS;
    } catch {
      return INITIAL_MAINTENANCE_LOGS;
    }
  });

  // Active Selected Machine Filter & UI State
  const [selectedMachineId, setSelectedMachineId] = useState<string>('all');
  const [machineTypeFilter, setMachineTypeFilter] = useState<'ALL' | MachineType>('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'overdue' | 'due_soon' | 'healthy' | 'overheating'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubTab, setActiveSubTab] = useState<'scheduler' | 'fleet' | 'intensity' | 'history' | 'quick_log'>('scheduler');

  // Modals state
  const [selectedTaskForService, setSelectedTaskForService] = useState<{
    machine: MachineFleetItem;
    task: MachineMaintenanceTask;
  } | null>(null);

  const [selectedTaskForGuide, setSelectedTaskForGuide] = useState<{
    machine: MachineFleetItem;
    task: MachineMaintenanceTask;
  } | null>(null);

  const [isAddMachineModalOpen, setIsAddMachineModalOpen] = useState(false);
  const [isLogBreakdownModalOpen, setIsLogBreakdownModalOpen] = useState(false);
  const [exportNotification, setExportNotification] = useState<string | null>(null);

  // Mark Service Form State
  const [technicianName, setTechnicianName] = useState('Senior Workshop Tech');
  const [serviceNotes, setServiceNotes] = useState('');
  const [partsReplacedInput, setPartsReplacedInput] = useState('');
  const [downtimeMinsInput, setDowntimeMinsInput] = useState('15');
  const [costSpentInput, setCostSpentInput] = useState('0');

  // New Machine Form State
  const [newMachineForm, setNewMachineForm] = useState({
    name: '',
    model: '',
    serialNumber: '',
    machineType: 'Laser' as MachineType,
    cumulativeHours: 0,
    location: 'Bay 1',
    powerRating: '100W',
    bedSize: '1300 x 900 mm',
  });

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('fabflow_machine_maintenance_fleet', JSON.stringify(machines));
    } catch (e) {
      console.error('Failed to save fleet to localStorage', e);
    }
  }, [machines]);

  useEffect(() => {
    try {
      localStorage.setItem('fabflow_maintenance_logs', JSON.stringify(serviceLogs));
    } catch (e) {
      console.error('Failed to save logs to localStorage', e);
    }
  }, [serviceLogs]);

  // Helper to compute task status
  const getTaskStatus = (machine: MachineFleetItem, task: MachineMaintenanceTask) => {
    const hoursSinceLast = Math.max(0, machine.cumulativeHours - task.lastPerformedHours);
    const percent = Math.min(200, (hoursSinceLast / task.intervalHours) * 100);
    const overdueHours = hoursSinceLast - task.intervalHours;

    let status: 'healthy' | 'due_soon' | 'overdue' = 'healthy';
    if (hoursSinceLast >= task.intervalHours) {
      status = 'overdue';
    } else if (percent >= 75) {
      status = 'due_soon';
    }

    return {
      hoursSinceLast: Number(hoursSinceLast.toFixed(1)),
      percent: Math.round(percent),
      overdueHours: Number(overdueHours.toFixed(1)),
      status,
    };
  };

  // Fleet Health & Summary Analytics
  const fleetAnalytics = useMemo(() => {
    let totalTasks = 0;
    let overdueTasksCount = 0;
    let dueSoonTasksCount = 0;
    let healthyTasksCount = 0;
    let totalHours = 0;
    let overheatingMachinesCount = 0;
    let totalShiftHours24h = 0;

    machines.forEach((m) => {
      totalHours += m.cumulativeHours;
      const intensity = calculateShiftIntensity(m);
      if (intensity.isExceeding80) overheatingMachinesCount++;
      totalShiftHours24h += intensity.shiftHours24h;

      m.tasks.forEach((t) => {
        totalTasks++;
        const { status } = getTaskStatus(m, t);
        if (status === 'overdue') overdueTasksCount++;
        else if (status === 'due_soon') dueSoonTasksCount++;
        else healthyTasksCount++;
      });
    });

    const fleetHealthScore = totalTasks > 0
      ? Math.max(0, Math.round(((healthyTasksCount * 1.0 + dueSoonTasksCount * 0.5) / totalTasks) * 100))
      : 100;

    const avgDutyCycle24h = machines.length > 0
      ? Number(((totalShiftHours24h / (machines.length * 24)) * 100).toFixed(1))
      : 0;

    return {
      totalMachines: machines.length,
      totalHours: Number(totalHours.toFixed(1)),
      totalTasks,
      overdueTasksCount,
      dueSoonTasksCount,
      healthyTasksCount,
      fleetHealthScore,
      overheatingMachinesCount,
      totalShiftHours24h: Number(totalShiftHours24h.toFixed(1)),
      avgDutyCycle24h,
    };
  }, [machines]);

  // Filtered Task Matrix
  const filteredTasks = useMemo(() => {
    const list: { machine: MachineFleetItem; task: MachineMaintenanceTask; statusInfo: ReturnType<typeof getTaskStatus> }[] = [];

    machines.forEach((m) => {
      // Machine filter
      if (selectedMachineId !== 'all' && m.id !== selectedMachineId) return;
      if (machineTypeFilter !== 'ALL' && m.machineType !== machineTypeFilter) return;

      // Overheating filter check on machine level
      if (urgencyFilter === 'overheating') {
        const intensity = calculateShiftIntensity(m);
        if (!intensity.isExceeding80) return;
      }

      m.tasks.forEach((t) => {
        const statusInfo = getTaskStatus(m, t);

        // Urgency filter
        if (urgencyFilter === 'overdue' && statusInfo.status !== 'overdue') return;
        if (urgencyFilter === 'due_soon' && statusInfo.status !== 'due_soon') return;
        if (urgencyFilter === 'healthy' && statusInfo.status !== 'healthy') return;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            t.title.toLowerCase().includes(q) ||
            t.titleHi.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q) ||
            (t.sparePartNeeded && t.sparePartNeeded.toLowerCase().includes(q));
          if (!match) return;
        }

        list.push({ machine: m, task: t, statusInfo });
      });
    });

    // Sort: Overdue first (descending % overdue), then Due Soon, then Healthy
    return list.sort((a, b) => b.statusInfo.percent - a.statusInfo.percent);
  }, [machines, selectedMachineId, machineTypeFilter, urgencyFilter, searchQuery]);

  // Shift Intensity 24-Hour Runtime Updater Handler
  const handleUpdateShiftHours = (machineId: string, newHours: number) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id === machineId) {
          const clamped = Math.max(0, Math.min(24, Math.round(newHours * 10) / 10));
          return { ...m, recent24hHours: clamped };
        }
        return m;
      })
    );
  };

  // Increment Machine Hours Handler
  const handleIncrementHours = (machineId: string, hoursToAdd: number) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id === machineId) {
          const updatedHours = Number((m.cumulativeHours + hoursToAdd).toFixed(1));
          return { ...m, cumulativeHours: updatedHours };
        }
        return m;
      })
    );
  };

  // Set Exact Machine Hours Handler
  const handleSetExactHours = (machineId: string, exactHours: number) => {
    if (isNaN(exactHours) || exactHours < 0) return;
    setMachines((prev) =>
      prev.map((m) => (m.id === machineId ? { ...m, cumulativeHours: Number(exactHours.toFixed(1)) } : m))
    );
  };

  // Quick Auto-Sync Current Workflow Job Duration into Machines
  const handleSyncWorkflowJobHours = () => {
    if (!currentWorkflow) return;
    // Estimate hours from current workflow (e.g., 35 mins -> ~0.6 hrs)
    const minutes = currentWorkflow.workflowSteps.reduce((acc, s) => acc + (s.durationMinutes || 0), 0) || 30;
    const hours = Number((minutes / 60).toFixed(2));

    setMachines((prev) =>
      prev.map((m) => {
        // If current workflow matches machine type
        const isMatched =
          currentWorkflow.machinesUsed.some((mu) => mu.machineType === m.machineType) ||
          currentWorkflow.machineType?.toLowerCase().includes(m.machineType.toLowerCase());

        if (isMatched) {
          return { ...m, cumulativeHours: Number((m.cumulativeHours + hours).toFixed(1)) };
        }
        return m;
      })
    );
  };

  // Perform / Mark Maintenance Service Complete
  const handleConfirmServicePerformed = () => {
    if (!selectedTaskForService) return;
    const { machine, task } = selectedTaskForService;
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    // Create service log entry
    const newLog: MaintenanceLogEntry = {
      id: `log-${Date.now()}`,
      machineId: machine.id,
      machineName: machine.name,
      machineType: machine.machineType,
      taskId: task.id,
      taskTitle: task.title,
      performedAtHours: machine.cumulativeHours,
      performedDate: dateStr,
      performedBy: technicianName.trim() || 'Workshop Operator',
      notes: serviceNotes.trim() || 'Scheduled preventative maintenance executed according to SOP.',
      partsReplaced: partsReplacedInput.trim() || 'None',
      downtimeMinutes: Number(downtimeMinsInput) || 15,
      costSpent: Number(costSpentInput) || 0,
    };

    // Update machine task last performed hours & date
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id === machine.id) {
          const updatedTasks = m.tasks.map((t) => {
            if (t.id === task.id) {
              return {
                ...t,
                lastPerformedHours: machine.cumulativeHours,
                lastPerformedDate: dateStr,
              };
            }
            return t;
          });
          return { ...m, tasks: updatedTasks };
        }
        return m;
      })
    );

    // Append to logs
    setServiceLogs((prev) => [newLog, ...prev]);

    // Reset Modal
    setSelectedTaskForService(null);
    setServiceNotes('');
    setPartsReplacedInput('');
    setDowntimeMinsInput('15');
    setCostSpentInput('0');
  };

  // Add New Machine Handler
  const handleAddNewMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMachineForm.name.trim()) return;

    const newId = `mac-custom-${Date.now()}`;
    const defaultTask: MachineMaintenanceTask = {
      id: `task-${newId}-general`,
      machineId: newId,
      title: `${newMachineForm.name} 50-Hour General Inspection & Lube`,
      titleHi: '50-घंटे का सामान्य निरीक्षण और ल्यूब्रिकेशन',
      category: 'Mechanical & Belts',
      intervalHours: 50,
      lastPerformedHours: newMachineForm.cumulativeHours,
      lastPerformedDate: new Date().toISOString().split('T')[0],
      estimatedDurationMins: 20,
      urgencyLevel: 'routine',
      requiredTools: ['Hex Key Set', 'Lint-free Wipes', 'Synthetic Lube Oil'],
      safetyWarning: 'Always disconnect main power before opening access hatches.',
      description: 'Perform routine mechanical inspection, rail wiping, and belt tension check.',
      descriptionHi: 'नियमित यांत्रिक निरीक्षण, रेल की सफाई और बेल्ट टेंशन की जांच करें।',
      steps: [
        'Power down the machine completely.',
        'Wipe dust from motion axis linear guides.',
        'Apply 3-4 drops of synthetic oil to bearing runners.',
        'Inspect drive belts for fraying or loose tension.',
      ],
    };

    const newMachine: MachineFleetItem = {
      id: newId,
      name: newMachineForm.name,
      model: newMachineForm.model || 'Custom Workshop CNC/Laser',
      serialNumber: newMachineForm.serialNumber || `FF-CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      machineType: newMachineForm.machineType,
      installationDate: new Date().toISOString().split('T')[0],
      cumulativeHours: Number(newMachineForm.cumulativeHours) || 0,
      location: newMachineForm.location || 'Workshop Floor',
      powerRating: newMachineForm.powerRating || 'Standard',
      bedSize: newMachineForm.bedSize || 'Standard Bed',
      status: 'operational',
      tasks: [defaultTask],
    };

    setMachines((prev) => [...prev, newMachine]);
    setIsAddMachineModalOpen(false);
    setNewMachineForm({
      name: '',
      model: '',
      serialNumber: '',
      machineType: 'Laser',
      cumulativeHours: 0,
      location: 'Bay 1',
      powerRating: '100W',
      bedSize: '1300 x 900 mm',
    });
  };

  // Delete Machine Handler
  const handleDeleteMachine = (machineId: string) => {
    if (confirm('Are you sure you want to remove this machine from the fleet scheduler?')) {
      setMachines((prev) => prev.filter((m) => m.id !== machineId));
      if (selectedMachineId === machineId) setSelectedMachineId('all');
    }
  };

  // Export Comprehensive Maintenance Logs & Machine Duty Cycles Report to CSV
  const handleExportMaintenanceLogsCSV = () => {
    const now = new Date();
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
    const dateFileStr = now.toISOString().split('T')[0];

    const lines: string[] = [];

    // TITLE & EXECUTIVE SUMMARY
    lines.push(`"FABFLOW INDUSTRIAL - MACHINE DUTY CYCLES & PREVENTATIVE MAINTENANCE AUDIT REPORT"`);
    lines.push(`"Report Generated:","${timestamp}"`);
    lines.push(`"Active Fleet Machines:","${machines.length} Machines"`);
    lines.push(`"Total Fleet Operating Hours:","${fleetAnalytics.totalHours} hrs"`);
    lines.push(`"24h Shift Overheating Machines (>80% Duty):","${fleetAnalytics.overheatingMachinesCount} Machines Flagged"`);
    lines.push(`"Critical Overdue PM Tasks:","${fleetAnalytics.overdueTasksCount}"`);
    lines.push(`"Upcoming Tasks Due Soon:","${fleetAnalytics.dueSoonTasksCount}"`);
    lines.push(`"Fleet Health Readiness Score:","${fleetAnalytics.fleetHealthScore}%"`);
    lines.push(`"Historical Service Logs Count:","${serviceLogs.length}"`);
    lines.push('');

    // SECTION 1: MACHINE FLEET DUTY CYCLES & SPECIFICATIONS
    lines.push(`"=== SECTION 1: FLEET DUTY CYCLES & MACHINE SPECIFICATIONS ==="`);
    const dutyHeaders = [
      'Machine ID',
      'Machine Name',
      'Machine Type',
      'Model',
      'Serial Number',
      'Location / Bay',
      'Cumulative Duty Cycle (Hours)',
      'Recent 24h Operating Hours',
      '24h Duty Cycle (%)',
      '24h Thermal Overheat Status (>80%)',
      'Ambient Temp (°C)',
      'Operational Status',
      'Power Rating',
      'Bed Dimensions',
      'Commission Date',
      'Configured PM Tasks',
      'Active Overdue Tasks',
      'Upcoming Due Soon Tasks',
    ];
    lines.push(dutyHeaders.map((h) => `"${h}"`).join(','));

    machines.forEach((m) => {
      let overdues = 0;
      let dueSoons = 0;
      m.tasks.forEach((t) => {
        const { status } = getTaskStatus(m, t);
        if (status === 'overdue') overdues++;
        if (status === 'due_soon') dueSoons++;
      });

      const intensity = calculateShiftIntensity(m);
      const overheatText = intensity.isExceeding80
        ? `CRITICAL OVERHEAT RISK (${intensity.dutyCyclePercent}% - Exceeds 80% limit by +${intensity.excessHours}h)`
        : intensity.isElevated
        ? `ELEVATED DUTY (${intensity.dutyCyclePercent}%)`
        : `OPTIMAL / SAFE (${intensity.dutyCyclePercent}%)`;

      const row = [
        m.id,
        m.name,
        m.machineType,
        m.model,
        m.serialNumber,
        m.location,
        m.cumulativeHours.toFixed(1),
        intensity.shiftHours24h.toFixed(1),
        `${intensity.dutyCyclePercent}%`,
        overheatText,
        m.ambientTempC ? `${m.ambientTempC}°C` : 'N/A',
        m.status.toUpperCase(),
        m.powerRating || 'Standard',
        m.bedSize || 'Standard Bed',
        m.installationDate,
        m.tasks.length,
        overdues,
        dueSoons,
      ];
      lines.push(row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','));
    });

    lines.push('');

    // SECTION 2: UPCOMING SERVICE DEADLINES & PREVENTATIVE MAINTENANCE MATRIX
    lines.push(`"=== SECTION 2: UPCOMING SERVICE DEADLINES & PREVENTATIVE MAINTENANCE MATRIX ==="`);
    const pmHeaders = [
      'Machine Name',
      'Machine Type',
      'Current Machine Hours (Duty Cycle)',
      'PM Task Title',
      'Hindi / Regional Title',
      'Category',
      'Maintenance Interval (Hours)',
      'Last Done At Machine Hours',
      'Last Service Date',
      'Elapsed Hours Since Last Service',
      'Hours Remaining Until Due',
      'Overdue Hours (If Any)',
      'PM Urgency Status (OVERDUE / DUE SOON / HEALTHY)',
      'Duty Cycle Used (%)',
      'Estimated Service Time (Mins)',
      'Required Spare Parts',
      'Required Tools & Consumables',
      'Safety SOP Warning',
    ];
    lines.push(pmHeaders.map((h) => `"${h}"`).join(','));

    const allTasks: { machine: MachineFleetItem; task: MachineMaintenanceTask; statusInfo: ReturnType<typeof getTaskStatus> }[] = [];
    machines.forEach((m) => {
      m.tasks.forEach((t) => {
        allTasks.push({ machine: m, task: t, statusInfo: getTaskStatus(m, t) });
      });
    });

    // Sort: Overdue first (descending % overdue), then Due Soon, then Healthy
    allTasks.sort((a, b) => b.statusInfo.percent - a.statusInfo.percent);

    allTasks.forEach(({ machine, task, statusInfo }) => {
      const remainingHours = Math.max(0, task.intervalHours - statusInfo.hoursSinceLast);
      const row = [
        machine.name,
        machine.machineType,
        machine.cumulativeHours.toFixed(1),
        task.title,
        task.titleHi || '',
        task.category,
        task.intervalHours,
        task.lastPerformedHours,
        task.lastPerformedDate,
        statusInfo.hoursSinceLast.toFixed(1),
        remainingHours.toFixed(1),
        statusInfo.status === 'overdue' ? statusInfo.overdueHours.toFixed(1) : '0.0',
        statusInfo.status.toUpperCase(),
        `${statusInfo.percent}%`,
        task.estimatedDurationMins,
        task.sparePartNeeded || 'None Required',
        task.requiredTools.join('; '),
        task.safetyWarning,
      ];
      lines.push(row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','));
    });

    lines.push('');

    // SECTION 3: HISTORICAL SERVICE LOGS & AUDIT TRAIL
    lines.push(`"=== SECTION 3: HISTORICAL MAINTENANCE SERVICE LOGS ==="`);
    const historyHeaders = [
      'Log ID',
      'Service Date',
      'Machine Name',
      'Machine Type',
      'Task Title',
      'Operating Hours At Service',
      'Technician / Operator Name',
      'Machine Downtime (Minutes)',
      'Service Cost (INR)',
      'Parts Replaced',
      'Technician Notes & SOP Observations',
    ];
    lines.push(historyHeaders.map((h) => `"${h}"`).join(','));

    if (serviceLogs.length === 0) {
      lines.push(`"N/A","N/A","No historical services logged yet.","N/A","N/A","0","N/A","0","0","None","N/A"`);
    } else {
      serviceLogs.forEach((l) => {
        const row = [
          l.id,
          l.performedDate,
          l.machineName,
          l.machineType,
          l.taskTitle,
          l.performedAtHours,
          l.performedBy,
          l.downtimeMinutes,
          l.costSpent || 0,
          l.partsReplaced || 'None',
          l.notes,
        ];
        lines.push(row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','));
      });
    }

    const csvContent = lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const filename = `FabFlow_Machine_Maintenance_Duty_Cycles_Report_${dateFileStr}.csv`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotification(`Exported ${filename} successfully (${machines.length} machines, ${allTasks.length} PM schedules, ${serviceLogs.length} logs)`);
    setTimeout(() => setExportNotification(null), 5000);
  };

  // Alias for backwards compatibility
  const handleExportCSV = handleExportMaintenanceLogsCSV;

  // Icon selector for machine types
  const getMachineIcon = (type: MachineType) => {
    switch (type) {
      case 'Laser':
        return <Flame className="w-4 h-4 text-rose-400" />;
      case 'CNC':
        return <Cpu className="w-4 h-4 text-blue-400" />;
      case 'UV_DTF':
        return <Printer className="w-4 h-4 text-purple-400" />;
      case 'Vinyl':
        return <Scissors className="w-4 h-4 text-amber-400" />;
      default:
        return <Wrench className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div id="machine-maintenance-scheduler" className="space-y-6 animate-fadeIn">
      {/* SECTION 1: HEADER & TOP FLEET HEALTH HUD */}
      <div className="bg-gradient-to-br from-neutral-900 via-slate-900 to-neutral-950 border border-slate-800 rounded-3xl p-4 sm:p-6 lg:p-7 shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shadow-inner">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    {language === 'hi'
                      ? 'मशीन मेंटेनेंस शेड्यूलर व प्रिवेंटिव अलर्ट्स'
                      : language === 'hinglish'
                      ? 'Machine Maintenance Scheduler & PM Alerts'
                      : 'Machine Maintenance Scheduler'}
                  </h2>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 uppercase tracking-wider">
                    {fleetAnalytics.totalMachines} Machines Active
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {language === 'hi'
                    ? 'ऑपरेटिंग घंटों के आधार पर CO2 लेजर, CNC राउटर, UV फ्लैटबेड व विनाइल प्लॉटर की समय पर सर्विसिंग'
                    : language === 'hinglish'
                    ? 'Cumulative operating hours tracking, optics, spindle tapers, lube cycles & auto PM alerts'
                    : 'Preventative maintenance tracking based on cumulative spindle/laser operating hours'}
                </p>
              </div>
            </div>
          </div>

          {/* Top Actions: Export CSV, Sync Active Job Hours & Add Machine */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Export Maintenance Logs Button */}
            <button
              type="button"
              id="export-maintenance-logs-top-btn"
              onClick={handleExportMaintenanceLogsCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/50 text-slate-100 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md hover:scale-[1.02] group"
              title="Download comprehensive CSV report with all machine duty cycles and upcoming service deadlines"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span>
                {language === 'hi'
                  ? 'मेंटेनेंस लॉग्स एक्सपोर्ट करें'
                  : language === 'hinglish'
                  ? 'Export Maintenance Logs (CSV)'
                  : 'Export Maintenance Logs'}
              </span>
            </button>

            {currentWorkflow && (
              <button
                type="button"
                onClick={handleSyncWorkflowJobHours}
                className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                title="Automatically log active job duration into matching machines"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>
                  {language === 'hi'
                    ? '+ जॉब टाइम लॉग करें'
                    : language === 'hinglish'
                    ? '+ Sync Active Job Run'
                    : '+ Log Current Job Time'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddMachineModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-orange-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'hi' ? 'नई मशीन जोड़ें' : 'Add Machine'}</span>
            </button>
          </div>
        </div>

        {/* EXPORT SUCCESS NOTIFICATION BANNER */}
        {exportNotification && (
          <div className="p-3 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-center justify-between gap-3 animate-fadeIn shadow-lg shadow-emerald-950/50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-medium">{exportNotification}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportNotification(null)}
              className="text-emerald-400 hover:text-white text-xs font-bold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* FLEET KPI METRICS CARDS (5 Metric Overview) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          {/* KPI 1: Fleet Readiness Health */}
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{language === 'hi' ? 'फ्लीट हेल्थ स्कोर' : 'Fleet Health'}</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white tracking-tight">
                {fleetAnalytics.fleetHealthScore}%
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold">
                {fleetAnalytics.fleetHealthScore >= 80 ? 'Optimal' : 'Needs Action'}
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full transition-all duration-500 ${
                  fleetAnalytics.fleetHealthScore >= 80
                    ? 'bg-emerald-500'
                    : fleetAnalytics.fleetHealthScore >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${fleetAnalytics.fleetHealthScore}%` }}
              />
            </div>
          </div>

          {/* KPI 2: Critical Overdue Tasks */}
          <button
            type="button"
            onClick={() => {
              setUrgencyFilter(urgencyFilter === 'overdue' ? 'all' : 'overdue');
              setActiveSubTab('scheduler');
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              fleetAnalytics.overdueTasksCount > 0
                ? 'bg-rose-950/30 border-rose-500/40 hover:border-rose-500 hover:bg-rose-950/50 ring-1 ring-rose-500/20'
                : 'bg-slate-950/70 border-slate-800 text-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-rose-300 mb-1">
              <span className="font-semibold">{language === 'hi' ? 'अति आवश्यक ओवरड्यू' : 'Critical Overdue'}</span>
              <ShieldAlert className={`w-4 h-4 ${fleetAnalytics.overdueTasksCount > 0 ? 'text-rose-400 animate-bounce' : 'text-slate-500'}`} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-rose-400 tracking-tight">
                {fleetAnalytics.overdueTasksCount}
              </span>
              <span className="text-[10px] text-rose-400/80 font-medium">
                {fleetAnalytics.overdueTasksCount > 0 ? 'Urgent Actions' : 'None Clean'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              {language === 'hi' ? 'क्लिक करके देखें' : 'Click to filter'}
            </span>
          </button>

          {/* KPI 3: Due Soon Tasks */}
          <button
            type="button"
            onClick={() => {
              setUrgencyFilter(urgencyFilter === 'due_soon' ? 'all' : 'due_soon');
              setActiveSubTab('scheduler');
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              fleetAnalytics.dueSoonTasksCount > 0
                ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-500'
                : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-amber-300 mb-1">
              <span className="font-semibold">{language === 'hi' ? 'जल्द सर्विसिंग ड्यू' : 'Due Soon (<25%)'}</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-400 tracking-tight">
                {fleetAnalytics.dueSoonTasksCount}
              </span>
              <span className="text-[10px] text-amber-300/80 font-medium">Upcoming PMs</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              {language === 'hi' ? 'क्लिक करके देखें' : 'Click to filter'}
            </span>
          </button>

          {/* KPI 4: 24-Hour Shift Intensity & Overheating Thermal Guard */}
          <button
            type="button"
            onClick={() => {
              if (fleetAnalytics.overheatingMachinesCount > 0) {
                setUrgencyFilter(urgencyFilter === 'overheating' ? 'all' : 'overheating');
                setActiveSubTab('fleet');
              } else {
                setActiveSubTab('fleet');
              }
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              fleetAnalytics.overheatingMachinesCount > 0
                ? 'bg-gradient-to-br from-rose-950/50 to-neutral-900 border-rose-500/70 ring-1 ring-rose-500/40 hover:border-rose-400'
                : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
            }`}
            title="Shift intensity thermal duty cycle indicator (>80% limit in 24h)"
          >
            <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
              <span className="font-semibold">
                {language === 'hi' ? '24h ओवरहीटिंग गार्ड' : 'Shift Heat (>80%)'}
              </span>
              {fleetAnalytics.overheatingMachinesCount > 0 ? (
                <Flame className="w-4 h-4 text-rose-400 animate-bounce fill-rose-500/30" />
              ) : (
                <ThermometerSnowflake className="w-3.5 h-3.5 text-cyan-400" />
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl font-black tracking-tight ${
                  fleetAnalytics.overheatingMachinesCount > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {fleetAnalytics.overheatingMachinesCount}
              </span>
              <span
                className={`text-[10px] font-bold ${
                  fleetAnalytics.overheatingMachinesCount > 0 ? 'text-rose-300' : 'text-emerald-400'
                }`}
              >
                {fleetAnalytics.overheatingMachinesCount > 0
                  ? 'Overheating Risk'
                  : `Normal (${fleetAnalytics.avgDutyCycle24h}%)`}
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full transition-all duration-500 ${
                  fleetAnalytics.avgDutyCycle24h >= 80
                    ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                    : fleetAnalytics.avgDutyCycle24h >= 60
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, fleetAnalytics.avgDutyCycle24h)}%` }}
              />
            </div>
          </button>

          {/* KPI 5: Total Tracked Operating Hours & 30-Day Activity */}
          <button
            type="button"
            onClick={() => setActiveSubTab('intensity')}
            className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-950 flex flex-col justify-between text-left transition-all cursor-pointer group col-span-2 sm:col-span-1"
            title="Click to view past 30 days usage intensity chart"
          >
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{language === 'hi' ? 'कुल संचित घंटे' : 'Total Fleet Hours'}</span>
              <Activity className="w-3.5 h-3.5 text-blue-400 group-hover:text-amber-400 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white tracking-tight font-mono">
                {fleetAnalytics.totalHours}
              </span>
              <span className="text-xs text-slate-400 font-semibold">hrs</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{serviceLogs.length} Logs</span>
              </div>
              <span className="text-amber-400/90 font-semibold flex items-center gap-0.5 group-hover:underline">
                30D Trend <ChevronRight className="w-2.5 h-2.5" />
              </span>
            </div>
          </button>
        </div>

        {/* FLEET OVERHEATING & THERMAL OVERLOAD BANNER (If any machines exceed 80% duty cycle in 24h) */}
        <ShiftIntensityFleetOverviewBanner
          machines={machines}
          language={language}
          onFilterOverheating={() => {
            setUrgencyFilter('overheating');
            setActiveSubTab('fleet');
          }}
          onUpdateShiftHours={handleUpdateShiftHours}
        />

        {/* OVERDUE CRITICAL ALERT BANNER (If any overdue tasks exist) */}
        {fleetAnalytics.overdueTasksCount > 0 && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-950/80 via-neutral-900 to-rose-950/60 border border-rose-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-lg animate-pulse">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-500 text-slate-950 font-bold shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-rose-300 text-sm block">
                  {language === 'hi'
                    ? `चेतावनी: ${fleetAnalytics.overdueTasksCount} प्रिवेंटिव मेंटेनेंस टास्क ओवरड्यू हैं!`
                    : `ATTENTION: ${fleetAnalytics.overdueTasksCount} Preventative Maintenance Tasks are OVERDUE!`}
                </span>
                <span className="text-slate-300 text-[11px]">
                  {language === 'hi'
                    ? 'लेंस/मिरर डैमेज, कोलेट रनआउट या प्रिंटहेड क्लॉगिंग से बचने के लिए तत्काल सर्विस करें।'
                    : 'Running machinery past maintenance intervals risks optical fracture, bearing failure, or nozzle destruction.'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUrgencyFilter('overdue');
                setActiveSubTab('scheduler');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs transition-colors shrink-0 cursor-pointer self-start sm:self-auto"
            >
              {language === 'hi' ? 'ओवरड्यू टास्क देखें' : 'View Overdue Items'}
            </button>
          </div>
        )}

        {/* SECTION 2: SUB-NAVIGATION TABS (Scheduler, Fleet Odometer Manager, Service History) */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-4 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-2xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setActiveSubTab('scheduler')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'scheduler'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'मेंटेनेंस शेड्यूलर' : 'PM Scheduler Matrix'}</span>
              {fleetAnalytics.overdueTasksCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black">
                  {fleetAnalytics.overdueTasksCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('fleet')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'fleet'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'मशीन ऑवर मीटर (फ्लीट)' : 'Fleet & Hour Meters'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('intensity')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'intensity'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'hi' ? '30-दिन यूसेज इंटेंसिटी' : '30-Day Usage Intensity'}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-[10px] font-mono">
                Charts
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('history')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'history'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'सर्विस हिस्ट्री लॉग' : 'Service History'}</span>
              <span className="ml-1 text-[10px] text-slate-400 font-mono">({serviceLogs.length})</span>
            </button>
          </div>

          {/* Quick Consumables Link to Inventory Tab */}
          {onNavigateToTab && (
            <button
              type="button"
              onClick={() => onNavigateToTab('inventory')}
              className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors cursor-pointer"
              title="Check spare parts stock in inventory"
            >
              <Boxes className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'hi' ? 'स्पेयर पार्ट्स इन्वेंट्री देखें' : 'View Spare Parts Inventory'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* SUB-VIEW 1: PM SCHEDULER MATRIX */}
      {activeSubTab === 'scheduler' && (
        <div className="space-y-4">
          {/* SEARCH & FILTERS BAR */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  language === 'hi'
                    ? 'टास्क, मशीन, या स्पेयर पार्ट खोजें (जैसे: Lens, Collet, Chiller)...'
                    : 'Search tasks, machine, or required spare parts (e.g. Lens, Collet, Grease)...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Machine Type Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {(['ALL', 'Laser', 'CNC', 'UV_DTF', 'Vinyl'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMachineTypeFilter(type)}
                  className={`px-2.5 py-1.5 rounded-xl font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    machineTypeFilter === type
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {type === 'ALL'
                    ? 'All Types'
                    : type === 'UV_DTF'
                    ? 'UV / DTF'
                    : type}
                </button>
              ))}
            </div>

            {/* Machine Selector */}
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="all">⚡ All Machines ({machines.length})</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.cumulativeHours}h)
                </option>
              ))}
            </select>

            {/* Urgency Status Filter */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 flex-wrap">
              <button
                type="button"
                onClick={() => setUrgencyFilter('all')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  urgencyFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('overdue')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  urgencyFilter === 'overdue' ? 'bg-rose-500 text-slate-950 font-bold' : 'text-rose-400'
                }`}
              >
                Overdue
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('due_soon')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  urgencyFilter === 'due_soon' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-amber-400'
                }`}
              >
                Due Soon
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('healthy')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  urgencyFilter === 'healthy' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-emerald-400'
                }`}
              >
                Healthy
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('overheating')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  urgencyFilter === 'overheating'
                    ? 'bg-rose-500 text-slate-950 font-bold'
                    : 'text-rose-400 hover:text-rose-300'
                }`}
                title="Filter machines exceeding 80% duty cycle in 24h (overheating danger)"
              >
                <Flame className="w-3 h-3" />
                <span>&gt;80% Heat</span>
                {fleetAnalytics.overheatingMachinesCount > 0 && (
                  <span className="px-1 py-0.2 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 text-[9px] font-bold">
                    {fleetAnalytics.overheatingMachinesCount}
                  </span>
                )}
              </button>
            </div>

            {/* Quick Export Button */}
            <button
              type="button"
              onClick={handleExportMaintenanceLogsCSV}
              className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
              title="Export comprehensive CSV report"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>

          {/* TASK MATRIX CARDS */}
          {filteredTasks.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-base font-bold text-white">No Maintenance Tasks Matching Filters</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                All preventative maintenance items for this criteria are currently in good operational standing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setUrgencyFilter('all');
                  setMachineTypeFilter('ALL');
                  setSelectedMachineId('all');
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map(({ machine, task, statusInfo }) => {
                const isOverdue = statusInfo.status === 'overdue';
                const isDueSoon = statusInfo.status === 'due_soon';
                const machineIntensity = calculateShiftIntensity(machine);

                return (
                  <div
                    key={`${machine.id}-${task.id}`}
                    className={`rounded-3xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-all duration-200 relative overflow-hidden ${
                      isOverdue
                        ? 'bg-neutral-900/95 border-rose-500/60 shadow-xl shadow-rose-950/20 ring-1 ring-rose-500/30'
                        : isDueSoon
                        ? 'bg-neutral-900/90 border-amber-500/50 shadow-lg'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top Row: Machine Badge, Shift Intensity, & Urgency Status */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-[11px] font-semibold text-slate-300 border border-slate-700">
                            {getMachineIcon(machine.machineType)}
                            <span className="truncate max-w-[150px]">{machine.name}</span>
                          </div>
                          {/* 24-Hour Shift Intensity Indicator Badge */}
                          <ShiftIntensityBadge stats={machineIntensity} compact language={language} />
                        </div>

                        {/* Status Chip */}
                        {isOverdue ? (
                          <span className="px-2.5 py-1 rounded-full bg-rose-500 text-slate-950 font-black text-[11px] flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{statusInfo.overdueHours}h OVERDUE</span>
                          </span>
                        ) : isDueSoon ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[11px] border border-amber-500/40 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Due in {Math.max(0, task.intervalHours - statusInfo.hoursSinceLast).toFixed(1)}h</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-bold text-[11px] border border-emerald-500/30 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Healthy ({statusInfo.percent}%)</span>
                          </span>
                        )}
                      </div>

                      {/* Task Title */}
                      <h4 className="font-bold text-base text-white tracking-tight leading-snug">
                        {language === 'hi' ? task.titleHi || task.title : task.title}
                      </h4>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-slate-800/80 font-mono text-[10px] text-slate-300">
                          {task.category}
                        </span>
                        <span>•</span>
                        <span>Interval: <strong className="text-slate-200">{task.intervalHours} hrs</strong></span>
                        <span>•</span>
                        <span>Last done at: <strong className="text-slate-200">{task.lastPerformedHours}h</strong> ({task.lastPerformedDate})</span>
                      </div>
                    </div>

                    {/* Progress Bar Gauge */}
                    <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-400">
                          Hours Run Since Last Service: <strong className="text-white font-mono">{statusInfo.hoursSinceLast}h</strong> / {task.intervalHours}h
                        </span>
                        <span
                          className={`font-mono ${
                            isOverdue
                              ? 'text-rose-400 font-extrabold'
                              : isDueSoon
                              ? 'text-amber-400 font-bold'
                              : 'text-emerald-400'
                          }`}
                        >
                          {statusInfo.percent}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isOverdue
                              ? 'bg-rose-500'
                              : isDueSoon
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          }`}
                          style={{ width: `${Math.min(100, statusInfo.percent)}%` }}
                        />
                      </div>
                    </div>

                    {/* Description & Tools */}
                    <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/50">
                      <p className="line-clamp-2">
                        {language === 'hi' ? task.descriptionHi || task.description : task.description}
                      </p>
                      {task.sparePartNeeded && (
                        <div className="mt-2 text-[11px] text-amber-300/90 flex items-center gap-1 font-medium">
                          <Boxes className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Part: {task.sparePartNeeded}</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions: View Guide & Mark Serviced */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTaskForGuide({ machine, task })}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>{language === 'hi' ? 'SOP गाइड देखें' : 'SOP Guide'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTaskForService({ machine, task });
                          setServiceNotes(`Performed ${task.title} at ${machine.cumulativeHours} operating hours.`);
                        }}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isOverdue
                            ? 'bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-lg shadow-rose-500/20'
                            : isDueSoon
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                            : 'bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{language === 'hi' ? 'सर्विस मार्क करें' : 'Mark as Serviced'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 2: FLEET & LIVE HOUR METERS MANAGER */}
      {activeSubTab === 'fleet' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 lg:p-7 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-amber-400" />
                  <span>{language === 'hi' ? 'वर्कशॉप मशीन फ्लीट व ऑवर मीटर' : 'Workshop Machine Fleet & Hour Odometers'}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'hi'
                    ? 'प्रत्येक मशीन के कुल चालू घंटे अपडेट करें या जॉब टाइम जोड़ें।'
                    : 'Update machine odometer hours manually, log batch runs, or calibrate spindle meters.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportMaintenanceLogsCSV}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Export machine duty cycles and schedules report"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export Report</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddMachineModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-400 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Machine</span>
                </button>
              </div>
            </div>

            {/* MACHINE CARDS WITH HOUR METERS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {machines.map((machine) => {
                // Count overdue tasks for this machine
                const overdueCount = machine.tasks.filter(
                  (t) => machine.cumulativeHours - t.lastPerformedHours >= t.intervalHours
                ).length;

                return (
                  <div
                    key={machine.id}
                    className="p-5 rounded-3xl bg-slate-950 border border-slate-800 space-y-4 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-slate-900 border border-slate-700">
                            {getMachineIcon(machine.machineType)}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-base text-white">{machine.name}</h4>
                            <span className="text-xs text-slate-400">{machine.model}</span>
                          </div>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3 pt-1">
                          <span>SN: <strong className="font-mono text-slate-300">{machine.serialNumber}</strong></span>
                          <span>•</span>
                          <span>Location: <strong className="text-slate-300">{machine.location}</strong></span>
                        </div>
                      </div>

                      {/* Status / Alert */}
                      {overdueCount > 0 ? (
                        <span className="px-2 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-[10px] font-bold">
                          {overdueCount} PM Overdue
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          All Healthy
                        </span>
                      )}
                    </div>

                    {/* LIVE ODOMETER DIGITAL DISPLAY */}
                    <div className="bg-neutral-900 border border-amber-500/30 rounded-2xl p-3 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                          Total Operating Hours
                        </span>
                        <div className="flex items-baseline gap-1 font-mono text-2xl sm:text-3xl font-black text-white tracking-wider">
                          <span className="bg-black/80 px-2 py-0.5 rounded-lg border border-white/10 text-amber-300">
                            {machine.cumulativeHours.toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-400 font-sans font-semibold">hours</span>
                        </div>
                      </div>

                      {/* Quick Increments */}
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <button
                          type="button"
                          onClick={() => handleIncrementHours(machine.id, 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                          title="Add 1 operating hour"
                        >
                          +1h
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIncrementHours(machine.id, 5)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                          title="Add 5 operating hours"
                        >
                          +5h
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIncrementHours(machine.id, 20)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                          title="Add 20 batch operating hours"
                        >
                          +20h
                        </button>
                      </div>
                    </div>

                    {/* 24-HOUR SHIFT INTENSITY & OVERHEATING THERMAL INDICATOR */}
                    <ShiftIntensityVisualCard
                      machine={machine}
                      language={language}
                      onUpdateShiftHours={handleUpdateShiftHours}
                    />

                    {/* Specifications & Manage */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                      <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Power Rating:</span>
                        <span className="font-semibold text-slate-200">{machine.powerRating || 'Standard'}</span>
                      </div>
                      <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Bed Size:</span>
                        <span className="font-semibold text-slate-200">{machine.bedSize || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMachineId(machine.id);
                          setActiveSubTab('scheduler');
                        }}
                        className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <span>View {machine.tasks.length} Maintenance Tasks</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {machine.id.startsWith('mac-custom-') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMachine(machine.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 text-xs transition-colors cursor-pointer"
                          title="Delete custom machine"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: 30-DAY USAGE INTENSITY VISUALIZATION (RECHARTS) */}
      {activeSubTab === 'intensity' && (
        <div className="space-y-4 animate-fadeIn">
          <MachineUsageIntensityChart
            machines={machines}
            serviceLogs={serviceLogs}
            language={language}
            selectedMachineId={selectedMachineId}
            onSelectMachine={(id) => setSelectedMachineId(id)}
          />
        </div>
      )}

      {/* SUB-VIEW 4: SERVICE HISTORY & AUDIT LOGS */}
      {activeSubTab === 'history' && (
        <div className="space-y-6">
          {/* Top 30-Day Intensity Visualizer inside History */}
          <MachineUsageIntensityChart
            machines={machines}
            serviceLogs={serviceLogs}
            language={language}
            selectedMachineId={selectedMachineId}
            onSelectMachine={(id) => setSelectedMachineId(id)}
          />

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 lg:p-7 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-amber-400" />
                  <span>{language === 'hi' ? 'सर्विसिंग व मेंटेनेंस हिस्ट्री लॉग' : 'Maintenance Execution Log & ISO 9001 History'}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'hi'
                    ? 'सभी मशीनों के पिछले रिपेयर, पार्ट्स रिप्लेसमेंट और ऑपरेटर नोट्स का रिकॉर्ड।'
                    : 'Permanent digital audit ledger of preventative services, technician sign-offs, and spare parts.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="export-maintenance-logs-history-btn"
                  onClick={handleExportMaintenanceLogsCSV}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 hover:border-emerald-500/50 text-slate-100 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border border-slate-700 shadow-sm hover:scale-[1.02]"
                  title="Download comprehensive CSV report with all machine duty cycles and upcoming service deadlines"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>
                    {language === 'hi'
                      ? 'मेंटेनेंस लॉग्स एक्सपोर्ट करें'
                      : language === 'hinglish'
                      ? 'Export Maintenance Logs (CSV)'
                      : 'Export Maintenance Logs'}
                  </span>
                </button>
              </div>
            </div>

            {/* SERVICE LOGS LIST */}
            {serviceLogs.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No service logs recorded yet. When you mark tasks as serviced, they will appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {serviceLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors space-y-2 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-white text-sm">{log.taskTitle}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300 font-semibold">
                          {log.machineName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                        <span className="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                          {log.performedDate}
                        </span>
                        <span>@ <strong className="text-amber-300 font-mono">{log.performedAtHours}h</strong></span>
                      </div>
                    </div>

                    <p className="text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/60">
                      {log.notes}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 pt-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span>Technician: <strong className="text-slate-200">{log.performedBy}</strong></span>
                        {log.partsReplaced && log.partsReplaced !== 'None' && (
                          <span>• Replaced: <strong className="text-amber-300">{log.partsReplaced}</strong></span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span>Downtime: <strong className="text-slate-200">{log.downtimeMinutes} mins</strong></span>
                        {log.costSpent ? (
                          <span>• Cost: <strong className="text-emerald-400">₹{log.costSpent}</strong></span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: MARK AS SERVICED MODAL */}
      {selectedTaskForService && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  Log Service & Reset Maintenance Interval
                </span>
                <h3 className="text-base font-extrabold text-white">
                  {selectedTaskForService.task.title}
                </h3>
                <span className="text-xs text-slate-400">
                  {selectedTaskForService.machine.name} (Current: {selectedTaskForService.machine.cumulativeHours}h)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTaskForService(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Technician Name */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Technician / Operator Name:
                </label>
                <input
                  type="text"
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  placeholder="Enter technician name..."
                />
              </div>

              {/* Service Observations & Notes */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Service Notes / Observations:
                </label>
                <textarea
                  rows={3}
                  value={serviceNotes}
                  onChange={(e) => setServiceNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  placeholder="Details of cleaning, alignment, grease injected, or findings..."
                />
              </div>

              {/* Parts Replaced & Downtime */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Parts / Consumables Used:
                  </label>
                  <input
                    type="text"
                    value={partsReplacedInput}
                    onChange={(e) => setPartsReplacedInput(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Lens paper, IPA, Collet..."
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Downtime (Minutes):
                  </label>
                  <input
                    type="number"
                    value={downtimeMinsInput}
                    onChange={(e) => setDowntimeMinsInput(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedTaskForService(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmServicePerformed}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Service & Reset Timer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: STEP-BY-STEP SOP MAINTENANCE GUIDE */}
      {selectedTaskForGuide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-5 shadow-2xl my-8 animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] uppercase font-bold">
                    Standard Operating Procedure (SOP)
                  </span>
                  <span className="text-xs text-slate-400">
                    Est. {selectedTaskForGuide.task.estimatedDurationMins} Mins
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white mt-1">
                  {language === 'hi' ? selectedTaskForGuide.task.titleHi : selectedTaskForGuide.task.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedTaskForGuide.machine.name} • {selectedTaskForGuide.task.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTaskForGuide(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Safety Warning Box */}
            <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/50 flex items-start gap-3 text-xs text-rose-200">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-rose-300 uppercase tracking-wider text-[10px]">
                  Safety & LOTO Warning:
                </span>
                <span>{selectedTaskForGuide.task.safetyWarning}</span>
              </div>
            </div>

            {/* Required Tools & Parts */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Required Tools & Consumables:
              </h4>
              <div className="flex items-center gap-2 flex-wrap text-xs">
                {selectedTaskForGuide.task.requiredTools.map((tool, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-medium flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{tool}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Step-by-Step Procedure */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Step-by-Step Maintenance Workflow:
              </h4>
              <div className="space-y-2.5 text-xs">
                {selectedTaskForGuide.task.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3"
                  >
                    <div className="h-6 w-6 rounded-full bg-amber-500/20 text-amber-400 font-black text-xs flex items-center justify-center shrink-0 border border-amber-500/30">
                      {idx + 1}
                    </div>
                    <p className="text-slate-200 leading-relaxed pt-0.5">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedTaskForGuide(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Close Guide
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedTaskForService(selectedTaskForGuide);
                  setSelectedTaskForGuide(null);
                }}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Mark as Serviced Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD NEW MACHINE TO FLEET */}
      {isAddMachineModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleAddNewMachine}
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl animate-fadeIn"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Register Machine in Maintenance Fleet
                </h3>
                <p className="text-xs text-slate-400">
                  Add a CNC router, CO2/Fiber Laser, UV Flatbed, DTF or Vinyl Plotter to track maintenance hours.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddMachineModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Machine Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fiber Laser 1500W Sheet Metal / 6040 CNC"
                  value={newMachineForm.name}
                  onChange={(e) => setNewMachineForm({ ...newMachineForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Machine Type</label>
                  <select
                    value={newMachineForm.machineType}
                    onChange={(e) => setNewMachineForm({ ...newMachineForm, machineType: e.target.value as MachineType })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="Laser">Laser Cutter / Engraver</option>
                    <option value="CNC">CNC Router / Mill</option>
                    <option value="UV_DTF">UV Flatbed / DTF Printer</option>
                    <option value="Vinyl">Vinyl Plotter / Cutter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Current Hours (Odometer)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={newMachineForm.cumulativeHours}
                    onChange={(e) => setNewMachineForm({ ...newMachineForm, cumulativeHours: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Model / Controller</label>
                  <input
                    type="text"
                    placeholder="e.g. Ruida 6442 / Mach3 / Syntec"
                    value={newMachineForm.model}
                    onChange={(e) => setNewMachineForm({ ...newMachineForm, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Location / Bay</label>
                  <input
                    type="text"
                    placeholder="e.g. Bay 2 - CNC Floor"
                    value={newMachineForm.location}
                    onChange={(e) => setNewMachineForm({ ...newMachineForm, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddMachineModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-amber-500/20"
              >
                Save Machine
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
