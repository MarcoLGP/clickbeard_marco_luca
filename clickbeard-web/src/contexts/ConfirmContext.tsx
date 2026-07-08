import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import styles from '../components/ConfirmModal.module.css';
import sharedStyles from '../styles/shared.module.css';

type ConfirmType = 'warning' | 'danger' | 'info';

interface ConfirmOptions {
  title: string;
  message: string;
  type?: ConfirmType;
  confirmText?: string;
  cancelText?: string;
}

interface ConfirmContextData {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextData>({} as ConfirmContextData);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [resolver, setResolver] = useState<(value: boolean) => void>();

  const confirm = (opts: ConfirmOptions) => {
    setOptions(opts);
    setIsOpen(true);
    return new Promise<boolean>((resolve) => {
      setResolver(() => resolve);
    });
  };

  const handleConfirm = () => {
    if (resolver) resolver(true);
    setIsOpen(false);
  };

  const handleCancel = () => {
    if (resolver) resolver(false);
    setIsOpen(false);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {isOpen && options && (
        <div className={styles.overlay} onClick={handleCancel}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.header}>
              <div className={`${styles.icon} ${options.type === 'danger' ? styles.iconDanger : options.type === 'info' ? styles.iconInfo : styles.iconWarning}`}>
                <i className={`fa-solid ${options.type === 'danger' ? 'fa-triangle-exclamation' : options.type === 'info' ? 'fa-circle-info' : 'fa-circle-exclamation'}`}></i>
              </div>
              <h3 className={styles.title}>{options.title}</h3>
            </div>
            <p className={styles.message}>{options.message}</p>
            <div className={styles.actions}>
              <button 
                className={`${sharedStyles.btn} ${sharedStyles.btnOutline}`} 
                onClick={handleCancel}
              >
                {options.cancelText || 'Cancelar'}
              </button>
              <button 
                className={`${sharedStyles.btn} ${options.type === 'danger' ? sharedStyles.btnRed : sharedStyles.btnGold}`} 
                onClick={handleConfirm}
              >
                {options.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
