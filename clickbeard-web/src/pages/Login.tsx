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
          <div className={styles.themeWrap}>
            <button aria-label="Alternar Tema" onClick={toggleTheme} className={styles.themeBtn}>
              <i className={`fa-solid ${theme === 'dark' ? 'fa-lightbulb' : 'fa-moon'}`}></i>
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
            <div className={sharedStyles.inputWrapper}>
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required className={sharedStyles.passwordInput} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className={sharedStyles.passwordToggle}>
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>
          <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnFull}`} disabled={loading}>
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
            Entrar <i className="fa-solid fa-arrow-right"></i>
          </button>
          <div className={sharedStyles.forgotWrap}>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }}
              className={sharedStyles.forgotLink}>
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
