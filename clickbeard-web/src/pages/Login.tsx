import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import styles from './Login.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { toast('Preencha todos os campos.', 'warn'); return; }
    setLoading(true);
    try {
      await signIn(email, password);
      toast('Bem-vindo!');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao entrar.', 'err');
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
        <h1 className={styles.loginHeading}>Entrar</h1>
        <p className={styles.loginSub}>Acesse sua conta para gerenciar agendamentos.</p>

        <form onSubmit={handleSubmit}>
          <div className={sharedStyles.field}>
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com" required />
          </div>
          <div className={sharedStyles.field}>
            <label>Senha</label>
            <div className="password-input-wrapper" style={{ position: 'relative' }}>
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required style={{ paddingRight: '40px' }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                fontSize: '1rem', padding: '4px'
              }}>
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>
          <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} style={{ width: '100%' }} disabled={loading}>
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
            Entrar <i className="fa-solid fa-arrow-right"></i>
          </button>
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }}
              style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
              Esqueci minha senha
            </a>
          </div>
        </form>

        <div className={styles.loginFooter}>
          Não tem conta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/register'); }}>Criar conta</a>
        </div>
      </div>
    </div>
  );
}
