// Offline storage and workflow persistence engine for FabFlow
import { WorkflowPackage, MachineType } from '../types';

const OFFLINE_WORKFLOWS_KEY = 'fabflow_saved_workflows_offline';
const OFFLINE_SETTINGS_KEY = 'fabflow_offline_settings';

export interface OfflineStorageStats {
  savedWorkflowsCount: number;
  lastSyncTime: string;
  isServiceWorkerActive: boolean;
  storageUsedKb: number;
}

export const offlineStorage = {
  // Get all saved workflows
  getSavedWorkflows(): WorkflowPackage[] {
    try {
      const data = localStorage.getItem(OFFLINE_WORKFLOWS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load offline workflows from storage:', e);
      return [];
    }
  },

  // Save a workflow
  saveWorkflow(workflow: WorkflowPackage): boolean {
    try {
      const current = this.getSavedWorkflows();
      const existingIndex = current.findIndex((w) => w.id === workflow.id);
      let updated: WorkflowPackage[];

      if (existingIndex >= 0) {
        updated = [...current];
        updated[existingIndex] = { ...workflow, updatedAt: new Date().toISOString() };
      } else {
        updated = [{ ...workflow, savedOfflineAt: new Date().toISOString() }, ...current];
      }

      localStorage.setItem(OFFLINE_WORKFLOWS_KEY, JSON.stringify(updated));
      return true;
    } catch (e) {
      console.error('Failed to save workflow offline:', e);
      return false;
    }
  },

  // Delete a workflow
  deleteWorkflow(id: string): boolean {
    try {
      const current = this.getSavedWorkflows();
      const filtered = current.filter((w) => w.id !== id);
      localStorage.setItem(OFFLINE_WORKFLOWS_KEY, JSON.stringify(filtered));
      return true;
    } catch (e) {
      console.error('Failed to delete offline workflow:', e);
      return false;
    }
  },

  // Export full offline database as JSON backup file
  exportOfflineBackup(): string {
    const workflows = this.getSavedWorkflows();
    const machines = localStorage.getItem('fabflow_machine_networks') || '[]';
    const inventory = localStorage.getItem('fabflow_inventory_items') || '[]';
    
    const backup = {
      version: '1.2.0',
      exportedAt: new Date().toISOString(),
      workflows,
      machines: JSON.parse(machines),
      inventory: JSON.parse(inventory),
    };

    return JSON.stringify(backup, null, 2);
  },

  // Get storage stats
  getStats(): OfflineStorageStats {
    const workflows = this.getSavedWorkflows();
    let totalSize = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('fabflow_')) {
        totalSize += (localStorage.getItem(key) || '').length * 2; // ~2 bytes per char
      }
    }

    return {
      savedWorkflowsCount: workflows.length,
      lastSyncTime: localStorage.getItem('fabflow_last_offline_sync') || 'Just now',
      isServiceWorkerActive: typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller,
      storageUsedKb: Math.round((totalSize / 1024) * 10) / 10,
    };
  }
};
