import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import styles from './Register.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !password || !confirm) {
      toast('Preencha todos os campos.', 'warn'); return;
    }
    if (password.length < 6) {
      toast('Senha deve ter no mínimo 6 caracteres.', 'warn'); return;
    }
    if (password !== confirm) {
      toast('As senhas não conferem.', 'err'); return;
    }
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password });
      toast('Conta criada! Faça login.');
      navigate('/login');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao criar conta.', 'err');
    } finally {
      setLoading(false);
    }
  }

  function getPasswordStrength() {
    if (!password) return { width: '0%', color: 'var(--input-bg)', text: '' };
    if (password.length < 6) return { width: '33%', color: 'var(--rust)', text: 'Fraca' };
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { width: '100%', color: 'var(--emerald)', text: 'Forte' };
    }
    return { width: '66%', color: 'var(--gold)', text: 'Média' };
  }

  const strength = getPasswordStrength();

  return (
    <div className={`${styles.screen} ${styles.active}`}>
      <div className={styles.registerCard}>
        <h1 className={styles.loginHeading}>Criar conta</h1>
        <p className={styles.loginSub}>Cadastre-se para agendar seu horário.</p>
        
        <form onSubmit={handleSubmit}>
          <div className={sharedStyles.field}>
            <label>Nome completo</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" required />
          </div>
          <div className={sharedStyles.field}>
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
          </div>
          <div className={sharedStyles.field}>
            <label>Senha</label>
            <div style={{ position: 'relative' }}>
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" required style={{ paddingRight: '40px' }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                fontSize: '1rem', padding: '4px'
              }}>
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {password.length > 0 && (
              <>
                <div className={styles.passwordStrength}>
                  <div className={styles.strengthBar} style={{ width: strength.width, background: strength.color }}></div>
                </div>
                <div className={styles.strengthText} style={{ color: strength.color }}>{strength.text}</div>
              </>
            )}
          </div>
          <div className={sharedStyles.field}>
            <label>Confirmar senha</label>
            <div style={{ position: 'relative' }}>
              <input type={showConfirm ? "text" : "password"} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repita a senha" required style={{ paddingRight: '40px' }} />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{
                position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                fontSize: '1rem', padding: '4px'
              }}>
                <i className={`fa-regular ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>
          <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-user-plus"></i>}
            Criar conta
          </button>
        </form>
        
        <div className={styles.loginFooter}>
          Já tem conta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Entrar</a>
        </div>
      </div>
    </div>
  );
}
