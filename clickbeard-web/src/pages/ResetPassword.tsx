import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import styles from './Login.module.css';
import rpStyles from './ResetPassword.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenStatus, setTokenStatus] = useState<{ valid: boolean; reason?: string } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setValidating(false);
      setTokenStatus({ valid: false, reason: 'Link de recuperação inválido ou ausente.' });
      return;
    }
    api.post('/auth/validate-reset-token', { token })
      .then(res => setTokenStatus(res.data))
      .catch(() => setTokenStatus({ valid: false, reason: 'Erro ao validar token. Tente novamente.' }))
      .finally(() => setValidating(false));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (newPassword !== confirmPassword) { toast('As senhas não conferem.', 'err'); return; }
    if (newPassword.length < 6) { toast('A senha deve ter pelo menos 6 caracteres.', 'err'); return; }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setDone(true);
      toast('Senha redefinida com sucesso!', 'ok');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erro ao redefinir senha.';
      setSubmitError(msg);
      toast(msg, 'err');
    } finally {
      setSubmitting(false);
    }
  }

  function renderFeedback(icon: string, iconClass: string, title: string, msg: string) {
    return (
      <div className={rpStyles.feedbackCard}>
        <div className={`${rpStyles.feedbackIcon} ${iconClass}`}>
          <i className={`fa-solid ${icon}`}></i>
        </div>
        <div className={rpStyles.feedbackTitle}>{title}</div>
        <p className={rpStyles.feedbackMsg}>{msg}</p>
        <button className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} onClick={() => navigate('/login')}>
          Ir para o Login
        </button>
      </div>
    );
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

        <h1 className={styles.loginHeading}>Redefinir Senha</h1>

        {validating ? (
          <div className={rpStyles.feedbackCard}>
            <div className={`${rpStyles.feedbackIcon} ${rpStyles.feedbackWarn}`}>
              <i className="fa-solid fa-spinner fa-spin"></i>
            </div>
            <div className={rpStyles.feedbackTitle}>Validando token...</div>
            <p className={rpStyles.feedbackMsg}>Aguarde enquanto verificamos seu link de recuperação.</p>
          </div>
        ) : !token || (tokenStatus && !tokenStatus.valid) ? (
          renderFeedback(
            'fa-triangle-exclamation',
            rpStyles.feedbackErr,
            'Link inválido',
            tokenStatus?.reason || 'Este link de recuperação não é válido.'
          )
        ) : done ? (
          renderFeedback(
            'fa-check-circle',
            rpStyles.feedbackOk,
            'Senha redefinida!',
            'Sua senha foi alterada com sucesso. Faça login com sua nova senha.'
          )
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
              {submitError && (
                <div className={rpStyles.formError}>
                  <p>{submitError}</p>
                </div>
              )}
              <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnFull}`} disabled={submitting}>
                {submitting ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
                Redefinir Senha
              </button>
            </form>
          </>
        )}

        {tokenStatus?.valid && !done && (
          <div className={styles.loginFooter}>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Voltar ao Login</a>
          </div>
        )}
      </div>
    </div>
  );
}