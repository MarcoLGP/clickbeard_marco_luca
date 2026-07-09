import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import styles from './Login.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) { toast('Token de recuperação não encontrado.', 'err'); return; }
    if (newPassword !== confirmPassword) { toast('As senhas não conferem.', 'err'); return; }
    if (newPassword.length < 6) { toast('A senha deve ter pelo menos 6 caracteres.', 'err'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setDone(true);
      toast('Senha redefinida com sucesso!', 'ok');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao redefinir senha.', 'err');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`${styles.screen} ${styles.active}`}>
      <div className={styles.loginLeft}>
        <div className={styles.loginBrand}>
          <img src="/clickbeard_logo.png" alt="ClickBeard" />
          <p className={styles.loginTagline}>
            Onde o <em>estilo</em> encontra a tradição. Agende, sente e relaxe.
          </p>
        </div>
      </div>
      <div className={styles.loginRight}>
        <div style={{ position: 'absolute', top: 20, right: 24 }}>
          <button aria-label="Alternar Tema" onClick={toggleTheme} style={{
            background: 'var(--bg-raised)', border: '1px solid var(--border-color)', borderRadius: 6,
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1rem'
          }}>
            <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
          </button>
        </div>

        <h1 className={styles.loginHeading}>Redefinir Senha</h1>

        {!token ? (
          <>
            <p className={styles.loginSub}>Link de recuperação inválido ou ausente.</p>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} style={{ width: '100%' }} onClick={() => navigate('/login')}>
              Voltar ao Login
            </button>
          </>
        ) : done ? (
          <>
            <p className={styles.loginSub}>Sua senha foi redefinida com sucesso.</p>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} style={{ width: '100%' }} onClick={() => navigate('/login')}>
              Ir para o Login
            </button>
          </>
        ) : (
          <>
            <p className={styles.loginSub}>Digite sua nova senha.</p>
            <form onSubmit={handleSubmit}>
              <div className={sharedStyles.field}>
                <label>Nova Senha</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres" required minLength={6} />
              </div>
              <div className={sharedStyles.field}>
                <label>Confirmar Senha</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repita a senha" required minLength={6} />
              </div>
              <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} style={{ width: '100%' }} disabled={loading}>
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
                Redefinir Senha
              </button>
            </form>
          </>
        )}

        <div className={styles.loginFooter}>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Voltar ao Login</a>
        </div>
      </div>
    </div>
  );
}