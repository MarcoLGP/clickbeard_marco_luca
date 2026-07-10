import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import styles from './Login.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { toast('Informe seu e-mail.', 'warn'); return; }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast('Link de recuperação gerado!', 'ok');
    } catch {
      toast('Erro ao solicitar recuperação.', 'err');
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

        <h1 className={styles.loginHeading}>Recuperar Senha</h1>

        {sent ? (
          <>
            <p className={styles.loginSub}>
              Um link de recuperação foi gerado. Verifique o console do servidor para acessá-lo.
            </p>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnFull}`} onClick={() => navigate('/login')}>
              Voltar ao Login
            </button>
          </>
        ) : (
          <>
            <p className={styles.loginSub}>Informe seu e-mail para receber o link de recuperação.</p>
            <form onSubmit={handleSubmit}>
              <div className={sharedStyles.field}>
                <label>E-mail</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="seu@email.com" required />
              </div>
              <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnFull}`} disabled={loading}>
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
                Enviar Link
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