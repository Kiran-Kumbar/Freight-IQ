// ── UI component barrel exports ───────────────────────────────
// Import any component directly from '@/components/ui'

export { Badge }                            from './Badge';
export type { BadgeProps, BadgeVariant as BadgeVariantType } from './Badge';

export { Button }                           from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Card, CardHeader, CardDivider, StatCard } from './Card';
export type { CardProps, CardHeaderProps, StatCardProps } from './Card';

export { Input }                            from './Input';
export type { InputProps }                  from './Input';

export { Select }                           from './Select';
export type { SelectProps, SelectOption }   from './Select';

export { Modal, ConfirmModal }              from './Modal';
export type { ModalProps, ConfirmModalProps, ModalSize } from './Modal';

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './Table';

export { Spinner, LoadingScreen }           from './Spinner';
export type { SpinnerProps }                from './Spinner';

export { Toast, ToastContainer, useToast }  from './Toast';
export type { ToastItem, ToastProps, ToastVariant } from './Toast';

export { Sidebar, DashboardShell }          from './Sidebar';
export type { SidebarProps, DashboardShellProps } from './Sidebar';
