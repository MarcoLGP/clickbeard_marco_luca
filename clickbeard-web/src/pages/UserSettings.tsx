import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { changePassword } from '../services/users';
import { useToast } from '../contexts/ToastContext';
import styles from './UserSettings.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function UserSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast('As senhas não conferem', 'err');
      return;
    }
    if (newPassword.length < 6) {
      toast('A nova senha deve ter pelo menos 6 caracteres', 'err');
      return;
    }
    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast('Senha alterada com sucesso', 'ok');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      toast('Erro ao alterar senha. Verifique a senha atual.', 'err');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Configurações</h1>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <i className="fa-solid fa-user"></i>
          <div>
            <div className={styles.cardTitle}>Perfil</div>
            <div className={styles.cardSub}>{user?.name}</div>
          </div>
        </div>
        <div className={styles.infoRow}>
          <span className={styles.infoLabel}>Email</span>
          <span className={styles.infoValue}>{user?.email}</span>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <i className="fa-solid fa-lock"></i>
          <div>
            <div className={styles.cardTitle}>Alterar Senha</div>
            <div className={styles.cardSub}>Mantenha sua conta segura</div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={sharedStyles.field}>
            <label>Senha Atual</label>
            <input
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className={sharedStyles.field}>
            <label>Nova Senha</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className={sharedStyles.field}>
            <label>Confirmar Nova Senha</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            className={`${sharedStyles.btn} ${sharedStyles.btnGold}`}
            disabled={saving}
          >
            {saving ? 'Salvando...' : 'Alterar Senha'}
          </button>
        </form>
      </div>
    </div>
  );
}
