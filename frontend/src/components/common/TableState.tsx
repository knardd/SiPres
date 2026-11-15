import React from 'react';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export const TableLoading: React.FC<{ message?: string }> = ({
  message = 'Memuat data dari server...',
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" aria-hidden="true" />
      <p className="text-sm text-slate-500 font-medium">{message}</p>
    </div>
  );
};

export const TableError: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => {
  return (
    <div className="bg-white border border-rose-200 rounded-xl p-8 text-center max-w-md mx-auto my-6">
      <AlertCircle className="w-9 h-9 text-rose-600 mx-auto mb-2" aria-hidden="true" />
      <h4 className="text-sm font-bold text-slate-900">Kendala Memuat Data</h4>
      <p className="text-xs text-slate-600 mt-1 mb-4 leading-relaxed">{message}</p>
      {onRetry && (
        <Button variant="primary" size="sm" onClick={onRetry} icon={<RefreshCw className="w-3.5 h-3.5" />}>
          Coba Muat Ulang
        </Button>
      )}
    </div>
  );
};

export const TableEmpty: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
      <div className="w-12 h-12 text-slate-300 mx-auto mb-3 flex items-center justify-center">
        {icon}
      </div>
      <h4 className="text-base font-bold text-slate-900">{title}</h4>
      <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-5">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
